// Minimal test harness: counts checks, throws on the first failure with a
// readable message. Run with: node tests/run-tests.mjs
let passed = 0;
let failed = 0;

export function check(name, cond, detail) {
  if (cond) {
    passed++;
  } else {
    failed++;
    throw new Error('FAIL: ' + name + (detail !== undefined ? ' — ' + detail : ''));
  }
}

export function approx(name, actual, expected, tolerance) {
  check(name, Math.abs(actual - expected) <= tolerance, 'got ' + actual + ', expected ' + expected + ' ± ' + tolerance);
}

export function report(suite) {
  // eslint-disable-next-line no-console
  console.log('[PASS] ' + suite + ' (' + passed + ' checks so far)');
}

export function summary() {
  // eslint-disable-next-line no-console
  console.log('tests: ' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) process.exit(1);
}
