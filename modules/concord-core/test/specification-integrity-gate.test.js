"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require( "../scripts/specification-integrity.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/specification-integrity-gate-" )
);
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-e1w4a9
/* {#it-7v2q9m} */ test( "diagnostics and validate refuse an edited immutable statement", () => {
  fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fWriteConcord( sDirRoot, {
    spec_directories: [ "specs" ],
    read_directories: [ "specs" ],
    ignored_directories: [],
    suites: [{ name: "root", directories: [ "test" ] }]
  });
  const sPathSpec = path.join( sDirRoot, "specs", "rule.md" );
  fs.writeFileSync( sPathSpec, "# Rule\n\n* {#s-abc123} Original obligation.\n" );

  const sBin = path.join( require("path").resolve(__dirname, "../../../test"), "../bin/concord" );
  const aRemap = spawnSync( process.execPath, [ sBin, "remap" ], {
    cwd: sDirRoot, encoding: "utf8"
  });
  assert.strictEqual( aRemap.status, 0, aRemap.stderr );
  assert.ok( fs.existsSync( path.join( sDirRoot, ".concord", "specification-hashes.json" )),
    aRemap.stdout + aRemap.stderr );
  fs.writeFileSync( sPathSpec, "# Rule\n\n* {#s-abc123} Edited obligation.\n" );
  const dChanged = new Date( Date.now() + 5000 );
  fs.utimesSync( sPathSpec, dChanged, dChanged );
  const aContext = faContextModel( sDirRoot );
  assert.match( aContext.reader.fvaSpec()[ 0 ].sText, /Edited obligation/ );
  assert.match( aContext.aModel.vaMarker.find(( aMarker ) => (
    aMarker.sId === "s-abc123"
  )).sTextRaw, /Edited obligation/ );
  const aIntegrity = faSpecificationIntegrity( sDirRoot, aContext.aModel );
  assert.strictEqual( aIntegrity.vaViolation.length, 1,
    JSON.stringify( aIntegrity, null, 2 ));

  let sDiagnostics = "";
  const cDiagnostics = fzDiagnostics(
    [], sDirRoot, ( sText ) => { sDiagnostics += sText; }
  );
  assert.strictEqual( cDiagnostics, 1, sDiagnostics );
  assert.match( sDiagnostics, /immutable specification #s-abc123/ );

  const aValidate = spawnSync( process.execPath, [ sBin, "validate" ], {
    cwd: sDirRoot, encoding: "utf8"
  });
  assert.strictEqual( aValidate.status, 1 );
  assert.match( aValidate.stdout, /immutable specification #s-abc123/ );
});
