"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faBashCoverageForProject } = require( "../scripts/concord-init-bash-coverage.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const fFixture = () => fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "bash-coverage-preserve-" )
);

// @------

// @proves s-k278ub
// @proves s-cct5nz
/* {#ut-7akgj9} */ test( "infers Bash test runs and source directories from configured suite paths", () => {
  const sRoot = fFixture();
  const vsPathFile = [
    "src/main.sh", "packages/utility/src/helper.sh",
    "test/run_tests.sh", "test/nested/run_tests.sh"
  ];
  try{
    vsPathFile.forEach(( sPath ) => {
      const sAbsolute = path.join( sRoot, sPath );
      fs.mkdirSync( path.dirname( sAbsolute ), { recursive: true });
      fs.writeFileSync( sAbsolute, "#!/bin/sh\necho ready\n" );
    });
    const aCoverage = faBashCoverageForProject(
      sRoot,
      vsPathFile,
      { suites: [
        { name: "root-tests", directories: [ "test" ] },
        { name: "nested-tests", directories: [ "test/nested" ] }
      ] },
      fs.readFileSync
    );
    assert.deepStrictEqual( aCoverage.runs, [
      { name: "bash-1", directory: "test", runner: "bash" },
      { name: "bash-2", directory: "test/nested", runner: "bash" }
    ]);
    assert.deepStrictEqual( aCoverage.source_directories,
      [ "packages/utility/src", "src" ]
    );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});