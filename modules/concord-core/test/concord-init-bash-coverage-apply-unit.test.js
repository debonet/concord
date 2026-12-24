"use strict";

const assert = require( "assert" );
const { fbApplyBashCoverageForInit } = require( "../scripts/concord-init-bash-coverage.js" );

// @proves s-fm77yc
// @proves s-hbihgz
/* {#ut-xccclp} */ test( "init adds inferred coverage without replacing existing settings", () => {
  const aConfig = {
    name: "existing-project",
    custom_setting: { keep: true },
    suites: [{ name: "shell", directories: [ "test" ] }]
  };
  const aCoverage = {
    runs: [{ name: "bash-1", directory: "test", runner: "bash" }],
    source_directories: [ "src" ]
  };
  const vsChange = [];

  assert.strictEqual(
    fbApplyBashCoverageForInit( aConfig, aCoverage, vsChange ), true
  );
  assert.deepStrictEqual( aConfig, {
    name: "existing-project",
    custom_setting: { keep: true },
    suites: [{ name: "shell", directories: [ "test" ] }],
    coverage: aCoverage
  });
  assert.deepStrictEqual( vsChange, [
    "added Bash coverage declaration to concord.json"
  ]);

  const aUnchanged = { name: "existing-project" };
  const vsNoChange = [];
  assert.strictEqual(
    fbApplyBashCoverageForInit( aUnchanged, null, vsNoChange ), false
  );
  assert.deepStrictEqual( aUnchanged, { name: "existing-project" });
  assert.deepStrictEqual( vsNoChange, []);
});
