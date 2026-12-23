import sharp from "sharp";

import path from "node:path";

import {
  fileURLToPath,
} from "node:url";

import {
  readdir,
  mkdir,
  stat,
  writeFile,
} from "node:fs/promises";

import {
  createHash,
} from "node:crypto";

import {
  createReadStream,
} from "node:fs";

const ROOT = path.resolve(
  path.dirname(
    fileURLToPath(import.meta.url)
  ),
  ".."
);

const SOURCE_DIRECTORY = path.join(
  ROOT,
  "Private"
);

const OUTPUT_DIRECTORY = path.join(
  ROOT,
  "src",
  "assets",
  "team"
);

const REPORT_DIRECTORY = path.join(
  ROOT,
  "reports",
  "performance"
);

const REPORT_FILE = path.join(
  REPORT_DIRECTORY,
  "portraits.json"
);

const SETTINGS = Object.freeze({
  maxWidth: 1200,

  maxHeight: 1600,

  initialQuality: 85,

  minimumQuality: 75,

  qualityStep: 2,

  targetBytes: 160_000,

  combinedTargetBytes: 500_000,
});

const MEMBERS = [
  {
    id: "swet",
    name: "Gabani Swet",
  },
  {
    id: "rushank",
    name: "Bhadani Rushank",
  },
  {
    id: "krishna",
    name: "Gadhiya Krishna",
  },
];

const EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

function formatBytes(bytes) {
  return (
    (bytes / 1000).toFixed(2) +
    " kB"
  );
}

async function hashFile(file) {
  const hash = createHash("sha256");

  for await (
    const chunk of createReadStream(file)
  ) {
    hash.update(chunk);
  }

  return hash.digest("hex");
}

async function findSources() {
  const entries = await readdir(
    SOURCE_DIRECTORY,
    {
      withFileTypes: true,
    }
  );

  const images = entries
    .filter(entry => entry.isFile())
    .map(entry => entry.name)
    .filter(file =>
      EXTENSIONS.has(
        path.extname(file).toLowerCase()
      )
    );

  return MEMBERS.map(member => {
    const matches = images.filter(file =>
      path.basename(
        file,
        path.extname(file)
      ).toLowerCase() === member.id
    );

    if (matches.length === 0) {
      throw new Error(
        `Original portrait missing: ${member.id}`
      );
    }

    if (matches.length > 1) {
      throw new Error(
        `Multiple original portraits found for ${member.id}: ` +
        matches.join(", ")
      );
    }

    return {
      ...member,

      source: path.join(
        SOURCE_DIRECTORY,
        matches[0]
      ),

      destination: path.join(
        OUTPUT_DIRECTORY,
        `${member.id}.webp`
      ),
    };
  });
}

async function encodePortrait(
  source,
  quality
) {
  return sharp(source)
    .rotate()
    .resize({
      width: SETTINGS.maxWidth,

      height: SETTINGS.maxHeight,

      fit: "inside",

      withoutEnlargement: true,
    })
    .webp({
      quality,

      effort: 6,

      alphaQuality: 100,

      smartSubsample: true,
    })
    .toBuffer();
}

async function preparePortrait(member) {
  const originalInformation =
    await stat(member.source);

  const originalMetadata =
    await sharp(member.source)
      .metadata();

  const originalHash =
    await hashFile(member.source);

  if (
    !originalMetadata.width ||
    !originalMetadata.height
  ) {
    throw new Error(
      `Invalid original dimensions: ${member.name}`
    );
  }

  let quality = SETTINGS.initialQuality;

  let optimized = await encodePortrait(
    member.source,
    quality
  );

  while (
    optimized.length >
      SETTINGS.targetBytes &&
    quality >
      SETTINGS.minimumQuality
  ) {
    quality = Math.max(
      SETTINGS.minimumQuality,

      quality - SETTINGS.qualityStep
    );

    optimized = await encodePortrait(
      member.source,
      quality
    );
  }

  const optimizedMetadata =
    await sharp(optimized)
      .metadata();

  if (optimizedMetadata.format !== "webp") {
    throw new Error(
      `Invalid WebP output: ${member.name}`
    );
  }

  if (
    !optimizedMetadata.width ||
    !optimizedMetadata.height ||
    optimizedMetadata.width >
      SETTINGS.maxWidth ||
    optimizedMetadata.height >
      SETTINGS.maxHeight
  ) {
    throw new Error(
      `Invalid optimized dimensions: ${member.name}`
    );
  }

  const rotatedOrientation =
    [5, 6, 7, 8].includes(
      originalMetadata.orientation
    );

  const originalWidth =
    rotatedOrientation
      ? originalMetadata.height
      : originalMetadata.width;

  const originalHeight =
    rotatedOrientation
      ? originalMetadata.width
      : originalMetadata.height;

  const expectedRatio =
    originalWidth / originalHeight;

  const actualRatio =
    optimizedMetadata.width /
    optimizedMetadata.height;

  const ratioDifference =
    Math.abs(
      actualRatio / expectedRatio - 1
    );

  if (ratioDifference > 0.01) {
    throw new Error(
      `Unexpected aspect ratio change: ${member.name}`
    );
  }

  if (
    optimizedMetadata.width >
      originalWidth ||
    optimizedMetadata.height >
      originalHeight
  ) {
    throw new Error(
      `Unexpected image upscaling: ${member.name}`
    );
  }

  return {
    member,

    buffer: optimized,

    report: {
      id: member.id,

      name: member.name,

      source: path.basename(
        member.source
      ),

      output: path.basename(
        member.destination
      ),

      originalBytes:
        originalInformation.size,

      optimizedBytes:
        optimized.length,

      originalWidth,

      originalHeight,

      optimizedWidth:
        optimizedMetadata.width,

      optimizedHeight:
        optimizedMetadata.height,

      quality,

      originalHash,

      reductionPercent:
        Number(
          (
            (
              1 -
              optimized.length /
                originalInformation.size
            ) * 100
          ).toFixed(2)
        ),

      targetMet:
        optimized.length <=
        SETTINGS.targetBytes,
    },
  };
}

async function main() {
  console.log(
    "\nIDEADOCK PORTRAIT OPTIMIZATION\n"
  );

  const sources = await findSources();

  await mkdir(
    OUTPUT_DIRECTORY,
    {
      recursive: true,
    }
  );

  await mkdir(
    REPORT_DIRECTORY,
    {
      recursive: true,
    }
  );

  const prepared = [];

  // Prepare and validate every image
  // before writing optimized copies.

  for (const member of sources) {
    console.log(
      `Processing ${member.name}...`
    );

    prepared.push(
      await preparePortrait(member)
    );
  }

  for (const item of prepared) {
    await writeFile(
      item.member.destination,
      item.buffer
    );

    const outputHash = await hashFile(
      item.member.destination
    );

    const expectedHash =
      createHash("sha256")
        .update(item.buffer)
        .digest("hex");

    if (outputHash !== expectedHash) {
      throw new Error(
        `Output verification failed: ${item.member.name}`
      );
    }

    const currentOriginalHash =
      await hashFile(
        item.member.source
      );

    if (
      currentOriginalHash !==
      item.report.originalHash
    ) {
      throw new Error(
        `Original portrait changed: ${item.member.name}`
      );
    }

    item.report.originalPreserved = true;

    item.report.outputHash = outputHash;
  }

  const portraits = prepared.map(
    item => item.report
  );

  const originalBytes = portraits.reduce(
    (sum, portrait) =>
      sum + portrait.originalBytes,
    0
  );

  const optimizedBytes = portraits.reduce(
    (sum, portrait) =>
      sum + portrait.optimizedBytes,
    0
  );

  const report = {
    generatedAt:
      new Date().toISOString(),

    settings: SETTINGS,

    portraits,

    totals: {
      originalBytes,

      optimizedBytes,

      savedBytes:
        originalBytes - optimizedBytes,

      reductionPercent:
        Number(
          (
            (
              1 -
              optimizedBytes /
                originalBytes
            ) * 100
          ).toFixed(2)
        ),

      targetMet:
        optimizedBytes <=
        SETTINGS.combinedTargetBytes,
    },
  };

  await writeFile(
    REPORT_FILE,

    JSON.stringify(
      report,
      null,
      2
    ),

    "utf8"
  );

  console.table(
    portraits.map(portrait => ({
      name: portrait.name,

      original: formatBytes(
        portrait.originalBytes
      ),

      optimized: formatBytes(
        portrait.optimizedBytes
      ),

      dimensions:
        `${portrait.optimizedWidth}x${portrait.optimizedHeight}`,

      quality: portrait.quality,

      reduction:
        portrait.reductionPercent + "%",

      status:
        portrait.targetMet
          ? "PASS"
          : "WARNING",
    }))
  );

  console.log(
    "\nOriginal total:",
    formatBytes(originalBytes)
  );

  console.log(
    "Optimized total:",
    formatBytes(optimizedBytes)
  );

  console.log(
    "Reduction:",
    report.totals.reductionPercent + "%"
  );

  console.log(
    "Original photographs preserved."
  );

  if (!report.totals.targetMet) {
    console.warn(
      "Combined portrait size exceeds target."
    );
  }

  if (
    portraits.some(
      portrait => !portrait.targetMet
    )
  ) {
    console.warn(
      "One or more portraits exceed their size target."
    );
  }

  console.log(
    "Report:",
    REPORT_FILE
  );

  console.log(
    "Portrait optimization completed."
  );
}

main().catch(error => {
  console.error(
    "Portrait optimization FAILED:",
    error
  );

  process.exitCode = 1;
});
