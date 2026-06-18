// Jest harness for the descriptor-factory render-smoke (N+19 · R1). NONE
// existed before — this is the test path the X-wired seam (decision 65.5)
// will mechanize. jest-expo provides the RN transform + native-module mocks;
// react-test-renderer mounts the factory output headless (no UI · R1).
/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  // The factory smoke is self-contained under src/nuri/factory; scope Jest to
  // it so the suite stays the descriptor-consumption proof (not the whole app).
  roots: ['<rootDir>/src/nuri/factory'],
};
