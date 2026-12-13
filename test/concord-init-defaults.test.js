// @spec specs/concord-process.md
"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const {
  faDefaultMotiveUpdate, faBashCoverageForProject
} = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDefaultFile = "intent/concord-defaults/modularity.md";
const fFixture = () => fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "concord-init-defaults-" )
);

// @proves s-6uzdfj
// @proves s-1hu0gu
// @proves s-k92rq5
// @proves s-pczzx1
// @proves s-rrvq5v
/* {#ut-1grj0u} */ test( "installs the packaged default motives verbatim and indexes intent", () => {
  const sRoot = fFixture();
  const aConfig = { intent_directories: [ "project-intent" ] };
  try{
    const aUpdate = faDefaultMotiveUpdate(
      sRoot, sDirRepo, aConfig, fs.existsSync, fs.readFileSync
    );
    const sPackaged = fs.readFileSync(
      path.join( sDirRepo, sDefaultFile ), "utf8"
    );
    assert.deepStrictEqual( aUpdate.vaWrite, [[ sDefaultFile, sPackaged ]]);
    assert.deepStrictEqual( aConfig.intent_directories, [ "project-intent", "intent" ]);
    assert.strictEqual( aUpdate.bConfigWrite, true );
    assert.strictEqual( aUpdate.vsProblem.length, 0 );
    [
      "The objective should not be to maximize the number of independently deployable components.",
      "A module should be the largest unit of functionality whose correctness can be established independently of its consumers,",
      "The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates."
    ].forEach(( sMotive ) => assert.ok( sPackaged.includes( sMotive )));
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-pczzx1
/* {#ut-ip4w1j} */ test( "leaves an identical packaged default unchanged on repeated updates", () => {
  const sRoot = fFixture();
  const sTarget = path.join( sRoot, sDefaultFile );
  const sPackaged = fs.readFileSync( path.join( sDirRepo, sDefaultFile ), "utf8" );
  fs.mkdirSync( path.dirname( sTarget ), { recursive: true });
  fs.writeFileSync( sTarget, sPackaged );
  const aConfig = { intent_directories: [ "intent" ] };
  try{
    const aUpdate = faDefaultMotiveUpdate(
      sRoot, sDirRepo, aConfig, fs.existsSync, fs.readFileSync
    );
    assert.deepStrictEqual( aUpdate.vaWrite, [] );
    assert.deepStrictEqual( aUpdate.vsChange, [] );
    assert.deepStrictEqual( aUpdate.vsProblem, [] );
    assert.strictEqual( aUpdate.bConfigWrite, false );
    assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sPackaged );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-etl4ia
/* {#ut-rn9trm} */ test( "reports a conflicting default without proposing an overwrite", () => {
  const sRoot = fFixture();
  const sTarget = path.join( sRoot, sDefaultFile );
  const sExisting = "project-owned intent\n";
  fs.mkdirSync( path.dirname( sTarget ), { recursive: true });
  fs.writeFileSync( sTarget, sExisting );
  try{
    const aUpdate = faDefaultMotiveUpdate(
      sRoot, sDirRepo, { intent_directories: [] },
      fs.existsSync, fs.readFileSync
    );
    assert.deepStrictEqual( aUpdate.vaWrite, [] );
    assert.deepStrictEqual( aUpdate.vsProblem, [
      sDefaultFile + " conflicts with a packaged default motive file"
    ]);
    assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sExisting );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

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
