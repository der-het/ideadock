export const PERFORMANCE_BUDGET = Object.freeze({
  initialJavaScript: Object.freeze({
    raw: 500_000,
    gzip: 180_000,
    brotli: 150_000,
  }),

  initialCSS: Object.freeze({
    raw: 150_000,
    gzip: 30_000,
    brotli: 25_000,
  }),

  individualJavaScript: Object.freeze({
    raw: 500_000,
    gzip: 180_000,
  }),

  individualImage: Object.freeze({
    raw: 250_000,
  }),

  teamPortraits: Object.freeze({
    individual: 180_000,
    total: 500_000,
  }),

  totalProductionAssets: Object.freeze({
    raw: 8_000_000,
  }),
});

export function evaluateBudget(
  name,
  actual,
  limit
) {
  const difference = actual - limit;

  return {
    name,
    actual,
    limit,
    difference,

    utilization:
      limit > 0
        ? Number(
            ((actual / limit) * 100).toFixed(2)
          )
        : null,

    status:
      actual <= limit
        ? "PASS"
        : "WARNING",
  };
}

export function formatBytes(bytes = 0) {
  if (bytes >= 1_000_000) {
    return (
      (bytes / 1_000_000).toFixed(2) +
      " MB"
    );
  }

  if (bytes >= 1000) {
    return (
      (bytes / 1000).toFixed(2) +
      " kB"
    );
  }

  return bytes + " B";
}
