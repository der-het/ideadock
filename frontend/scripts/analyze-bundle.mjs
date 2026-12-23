import {
  readFile,
  writeFile,
  readdir,
  mkdir,
  stat,
} from "node:fs/promises";

import path from "node:path";

import {
  fileURLToPath,
} from "node:url";

import {
  gzipSync,
  brotliCompressSync,
  constants,
} from "node:zlib";

import {
  PERFORMANCE_BUDGET,
  evaluateBudget,
  formatBytes,
} from "./performance-budget.mjs";

const SCRIPT_DIRECTORY = path.dirname(
  fileURLToPath(import.meta.url)
);

const ROOT = path.resolve(
  SCRIPT_DIRECTORY,
  ".."
);

const DIST = path.join(
  ROOT,
  "dist"
);

const REPORT_DIRECTORY = path.join(
  ROOT,
  "reports",
  "performance"
);

const MANIFEST_PATH = path.join(
  DIST,
  ".vite",
  "manifest.json"
);

const BASELINE_PATH = path.join(
  REPORT_DIRECTORY,
  "baseline.json"
);

const LATEST_PATH = path.join(
  REPORT_DIRECTORY,
  "latest.json"
);

const IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".avif",
  ".svg",
  ".gif",
  ".ico",
]);

const COMPRESSIBLE_EXTENSIONS = new Set([
  ".js",
  ".mjs",
  ".css",
  ".html",
  ".json",
  ".svg",
  ".txt",
]);

function normalizePath(value) {
  return value.replaceAll("\\", "/");
}

function classifyFile(file) {
  const extension = path.extname(
    file
  ).toLowerCase();

  if (
    extension === ".js" ||
    extension === ".mjs"
  ) {
    return "javascript";
  }

  if (extension === ".css") {
    return "css";
  }

  if (IMAGE_EXTENSIONS.has(extension)) {
    return "image";
  }

  if (
    [".woff", ".woff2", ".ttf", ".otf"]
      .includes(extension)
  ) {
    return "font";
  }

  if (extension === ".wasm") {
    return "wasm";
  }

  if (extension === ".html") {
    return "html";
  }

  return "other";
}

async function walk(directory) {
  const entries = await readdir(
    directory,
    {
      withFileTypes: true,
    }
  );

  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(
      directory,
      entry.name
    );

    if (entry.isDirectory()) {
      files.push(
        ...(await walk(fullPath))
      );
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

async function readJson(file) {
  try {
    const source = await readFile(
      file,
      "utf8"
    );

    return JSON.parse(
      source.replace(/^\uFEFF/, "")
    );
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }

    throw error;
  }
}

async function measureFile(file) {
  const information = await stat(file);

  const extension = path.extname(
    file
  ).toLowerCase();

  let gzip = null;
  let brotli = null;

  if (
    COMPRESSIBLE_EXTENSIONS.has(extension)
  ) {
    const content = await readFile(file);

    gzip = gzipSync(
      content,
      {
        level: 9,
      }
    ).length;

    brotli = brotliCompressSync(
      content,
      {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: 6,
        },
      }
    ).length;
  }

  return {
    file: normalizePath(
      path.relative(DIST, file)
    ),

    category: classifyFile(file),

    raw: information.size,

    gzip,
    brotli,
  };
}

function summarize(files) {
  return files.reduce(
    (result, file) => {
      result.count += 1;
      result.raw += file.raw;

      if (file.gzip !== null) {
        result.gzip += file.gzip;
        result.compressedFileCount += 1;
      }

      if (file.brotli !== null) {
        result.brotli += file.brotli;
      }

      return result;
    },
    {
      count: 0,
      raw: 0,
      gzip: 0,
      brotli: 0,
      compressedFileCount: 0,
    }
  );
}

function collectStaticDependencies(
  manifest,
  entryKeys
) {
  const visited = new Set();
  const files = new Set();
  const missing = new Set();

  function visit(key) {
    if (visited.has(key)) return;

    visited.add(key);

    const chunk = manifest[key];

    if (!chunk) {
      missing.add(key);
      return;
    }

    if (chunk.file) {
      files.add(
        normalizePath(chunk.file)
      );
    }

    for (const css of chunk.css || []) {
      files.add(
        normalizePath(css)
      );
    }

    for (const dependency of chunk.imports || []) {
      visit(dependency);
    }
  }

  for (const key of entryKeys) {
    visit(key);
  }

  return {
    files,
    visited,
    missing: [...missing],
  };
}

function analyzeManifest(
  manifest,
  assets
) {
  if (!manifest) {
    return {
      available: false,
      reason: "Vite manifest not found.",
    };
  }

  const entryKeys = Object.entries(
    manifest
  )
    .filter(
      ([, chunk]) => chunk.isEntry
    )
    .map(([key]) => key);

  if (!entryKeys.length) {
    return {
      available: false,
      reason: "No manifest entry points found.",
    };
  }

  const initial = collectStaticDependencies(
    manifest,
    entryKeys
  );

  const initialAssets = assets.filter(
    asset => initial.files.has(asset.file)
  );

  const knownAssetNames = new Set(
    assets.map(asset => asset.file)
  );

  const missingFiles = [
    ...initial.files,
  ].filter(
    file => !knownAssetNames.has(file)
  );

  const dynamicEntries = Object.entries(
    manifest
  )
    .filter(
      ([, chunk]) => chunk.isDynamicEntry
    )
    .map(([key, chunk]) => {
      const dependencies =
        collectStaticDependencies(
          manifest,
          [key]
        );

      const additionalAssets =
        assets.filter(
          asset =>
            dependencies.files.has(
              asset.file
            ) &&
            !initial.files.has(
              asset.file
            )
        );

      return {
        source: key,
        file: chunk.file,

        additionalJavaScript: summarize(
          additionalAssets.filter(
            asset =>
              asset.category ===
              "javascript"
          )
        ),

        additionalCSS: summarize(
          additionalAssets.filter(
            asset =>
              asset.category === "css"
          )
        ),
      };
    });

  return {
    available: true,

    complete:
      initial.missing.length === 0 &&
      missingFiles.length === 0,

    entryKeys,

    missingManifestEntries:
      initial.missing,

    missingFiles,

    initialFiles: [
      ...initial.files,
    ],

    initialJavaScript: summarize(
      initialAssets.filter(
        asset =>
          asset.category === "javascript"
      )
    ),

    initialCSS: summarize(
      initialAssets.filter(
        asset => asset.category === "css"
      )
    ),

    dynamicEntries,
  };
}

function evaluateReport(
  assets,
  loading,
  totals
) {
  const checks = [];

  if (
    loading.available &&
    loading.complete
  ) {
    for (const metric of [
      "raw",
      "gzip",
      "brotli",
    ]) {
      checks.push(
        evaluateBudget(
          "Initial JavaScript " + metric,

          loading.initialJavaScript[
            metric
          ],

          PERFORMANCE_BUDGET
            .initialJavaScript[metric]
        )
      );

      checks.push(
        evaluateBudget(
          "Initial CSS " + metric,

          loading.initialCSS[metric],

          PERFORMANCE_BUDGET
            .initialCSS[metric]
        )
      );
    }
  }

  checks.push(
    evaluateBudget(
      "Total production assets",
      totals.raw,
      PERFORMANCE_BUDGET
        .totalProductionAssets.raw
    )
  );

  for (const asset of assets) {
    if (
      asset.category === "javascript"
    ) {
      checks.push(
        evaluateBudget(
          asset.file + " raw",

          asset.raw,

          PERFORMANCE_BUDGET
            .individualJavaScript.raw
        )
      );

      checks.push(
        evaluateBudget(
          asset.file + " gzip",

          asset.gzip,

          PERFORMANCE_BUDGET
            .individualJavaScript.gzip
        )
      );
    }

    if (asset.category === "image") {
      checks.push(
        evaluateBudget(
          asset.file,

          asset.raw,

          PERFORMANCE_BUDGET
            .individualImage.raw
        )
      );
    }
  }

  const portraits = assets.filter(
    asset =>
      asset.category === "image" &&
      /(?:swet|rushank|krishna)/i.test(
        path.basename(asset.file)
      )
  );

  for (const portrait of portraits) {
    checks.push(
      evaluateBudget(
        "Portrait: " + portrait.file,

        portrait.raw,

        PERFORMANCE_BUDGET
          .teamPortraits.individual
      )
    );
  }

  if (portraits.length) {
    checks.push(
      evaluateBudget(
        "Combined team portraits",

        summarize(portraits).raw,

        PERFORMANCE_BUDGET
          .teamPortraits.total
      )
    );
  }

  return checks;
}

function compareValue(before, after) {
  if (
    typeof before !== "number" ||
    typeof after !== "number"
  ) {
    return null;
  }

  return {
    before,
    after,

    difference: after - before,

    changePercent:
      before > 0
        ? Number(
            (
              ((after - before) / before) *
              100
            ).toFixed(2)
          )
        : null,
  };
}

function compareReports(
  baseline,
  current
) {
  if (!baseline) return null;

  return {
    totalProductionAssets:
      compareValue(
        baseline.totals.raw,
        current.totals.raw
      ),

    javascript:
      compareValue(
        baseline.categories.javascript.raw,
        current.categories.javascript.raw
      ),

    images:
      compareValue(
        baseline.categories.image.raw,
        current.categories.image.raw
      ),

    initialJavaScriptGzip:
      compareValue(
        baseline.loading.complete
          ? baseline.loading
              .initialJavaScript?.gzip
          : null,

        current.loading.complete
          ? current.loading
              .initialJavaScript?.gzip
          : null
      ),
  };
}

function printSection(title) {
  console.log("");
  console.log("=".repeat(65));
  console.log(title);
  console.log("=".repeat(65));
}

function printReport(report) {
  printSection(
    "IDEADOCK PERFORMANCE ANALYSIS"
  );

  console.log(
    "Generated:",
    report.generatedAt
  );

  console.log(
    "Total files:",
    report.totals.count
  );

  console.log(
    "Total raw size:",
    formatBytes(report.totals.raw)
  );

  printSection("ASSET CATEGORIES");

  console.table(
    Object.entries(report.categories)
      .map(([category, values]) => ({
        category,

        files: values.count,

        raw: formatBytes(values.raw),

        gzip:
          values.compressedFileCount
            ? formatBytes(values.gzip)
            : "-",

        brotli:
          values.compressedFileCount
            ? formatBytes(values.brotli)
            : "-",
      }))
  );

  printSection(
    "INITIAL STATIC DEPENDENCIES"
  );

  if (
    report.loading.available &&
    report.loading.complete
  ) {
    console.table([
      {
        type: "JavaScript",

        raw: formatBytes(
          report.loading
            .initialJavaScript.raw
        ),

        gzip: formatBytes(
          report.loading
            .initialJavaScript.gzip
        ),

        brotli: formatBytes(
          report.loading
            .initialJavaScript.brotli
        ),
      },

      {
        type: "CSS",

        raw: formatBytes(
          report.loading.initialCSS.raw
        ),

        gzip: formatBytes(
          report.loading.initialCSS.gzip
        ),

        brotli: formatBytes(
          report.loading.initialCSS.brotli
        ),
      },
    ]);
  } else {
    console.warn(
      "Initial dependency analysis unavailable or incomplete."
    );

    console.warn(
      report.loading.reason ||
      report.loading.missingFiles ||
      ""
    );
  }

  printSection("LARGEST ASSETS");

  console.table(
    report.assets
      .slice(0, 20)
      .map(asset => ({
        file: asset.file,

        category: asset.category,

        raw: formatBytes(asset.raw),

        gzip:
          asset.gzip === null
            ? "-"
            : formatBytes(asset.gzip),

        brotli:
          asset.brotli === null
            ? "-"
            : formatBytes(asset.brotli),
      }))
  );

  printSection(
    "DYNAMIC ENTRY DEPENDENCIES"
  );

  if (report.loading.available) {
    console.table(
      report.loading.dynamicEntries
        .sort(
          (a, b) =>
            b.additionalJavaScript.raw -
            a.additionalJavaScript.raw
        )
        .slice(0, 20)
        .map(entry => ({
          source: entry.source,

          additionalJS: formatBytes(
            entry.additionalJavaScript.raw
          ),

          gzip: formatBytes(
            entry.additionalJavaScript.gzip
          ),

          additionalCSS: formatBytes(
            entry.additionalCSS.raw
          ),
        }))
    );
  }

  printSection("PERFORMANCE BUDGET");

  const warnings =
    report.budget.filter(
      check =>
        check.status === "WARNING"
    );

  console.log(
    "Passed:",
    report.budget.length -
      warnings.length
  );

  console.log(
    "Warnings:",
    warnings.length
  );

  console.table(
    warnings.map(check => ({
      metric: check.name,

      actual: formatBytes(
        check.actual
      ),

      limit: formatBytes(
        check.limit
      ),

      utilization:
        check.utilization + "%",

      status: check.status,
    }))
  );

  if (report.comparison) {
    printSection(
      "COMPARISON WITH BASELINE"
    );

    console.table(
      Object.entries(
        report.comparison
      )
        .filter(([, value]) => value)
        .map(([metric, value]) => ({
          metric,

          before: formatBytes(
            value.before
          ),

          after: formatBytes(
            value.after
          ),

          change:
            value.changePercent === null
              ? "-"
              : value.changePercent + "%",
        }))
    );
  }
}

async function main() {
  const argumentsList =
    process.argv.slice(2);

  const saveBaseline =
    argumentsList.includes(
      "--baseline"
    );

  await mkdir(
    REPORT_DIRECTORY,
    {
      recursive: true,
    }
  );

  const files = await walk(DIST);

  const assets = [];

  for (const file of files) {
    assets.push(
      await measureFile(file)
    );
  }

  assets.sort(
    (a, b) => b.raw - a.raw
  );

  const manifest = await readJson(
    MANIFEST_PATH
  );

  const loading = analyzeManifest(
    manifest,
    assets
  );

  const totals = summarize(assets);

  const categories = {};

  for (const category of [
    "javascript",
    "css",
    "image",
    "font",
    "wasm",
    "html",
    "other",
  ]) {
    categories[category] = summarize(
      assets.filter(
        asset =>
          asset.category === category
      )
    );
  }

  const report = {
    generatedAt:
      new Date().toISOString(),

    totals,
    categories,
    loading,
    assets,

    budget: evaluateReport(
      assets,
      loading,
      totals
    ),
  };

  const baseline = await readJson(
    BASELINE_PATH
  );

  report.comparison = compareReports(
    baseline,
    report
  );

  await writeFile(
    LATEST_PATH,

    JSON.stringify(
      report,
      null,
      2
    ),

    "utf8"
  );

  if (saveBaseline) {
    try {
      await writeFile(
        BASELINE_PATH,

        JSON.stringify(
          report,
          null,
          2
        ),

        {
          encoding: "utf8",
          flag: "wx",
        }
      );

      console.log(
        "Performance baseline saved."
      );
    } catch (error) {
      if (error.code !== "EEXIST") {
        throw error;
      }

      console.warn(
        "Existing baseline preserved."
      );
    }
  }

  printReport(report);

  console.log("");
  console.log(
    "Latest report:",
    LATEST_PATH
  );

  console.log(
    "Analysis completed successfully."
  );
}

main().catch(error => {
  console.error(
    "Bundle analysis failed:",
    error
  );

  process.exitCode = 1;
});
