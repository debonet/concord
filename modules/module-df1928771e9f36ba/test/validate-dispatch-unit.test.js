"use strict";

const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/validate.js" );
const { fWriteConcord, sPathConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = path.join( __dirname, "..", "tmp",
  `concord-validate-dispatch-unit-${process.pid}` );
const fsHash = ( sText ) => crypto.createHash( "sha1" )
  .update( sText, "utf8" ).digest( "hex" ).slice( 0, 7 );
const fWrite = ( sPath, sText ) => {
  const sFull = path.join( sDirRoot, sPath );
  fs.mkdirSync( path.dirname( sFull ), { recursive: true });
  fs.writeFileSync( sFull, sText );
};
const faRun = ( vsArg ) => {
  let sOut = "";
  let sErr = "";
  const cExit = fzMain(
    vsArg, sDirRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }
  );
  return { cExit, sOut, sErr };
};

afterEach(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @spec specs/concord-process.md
// @proves s-w3k8vn
// @proves s-3f32d1
// @proves s-0efd39
// @proves s-we8aly
// @proves s-rrsxdk
// @proves s-k91bzm
// @proves s-9lpx7a
// @proves s-84263e
// @proves s-6p4m8v
/* {#ut-o5k4p4} */ test( "validate rejects retired bypass options and keeps ordinary findings", () => {
  fWriteConcord( sDirRoot );
  fWrite( "concord.json", "{ invalid json\n" );
  const aHelp = faRun([ "--help" ]);
  expect( aHelp.cExit ).toBe( 0 );
  expect( aHelp.sOut ).toContain( "usage: concord validate" );
  expect( aHelp.sErr ).toBe( "" );
  const aInvalidContext = faRun([]);
  expect( aInvalidContext.cExit ).toBe( 2 );
  expect( aInvalidContext.sErr ).toContain( "concord.json is not one JSON object" );
  fWriteConcord( sDirRoot );
  const sText = "The operation returns its result.";
  const sHash = fsHash( sText );
  fWrite( "specs/a.md", [
    "# A", "", "Statement ids: complete", "", "## API", "",
    `* {#s-gatv01 <arch} ${sText}`, ""
  ].join( "\n" ));
  fWrite( "test/a.test.js", [
    "// @spec specs/a.md",
    `// @proves s-gatv01@${sHash}`,
    "/* {#it-vld001} */ test( \"checks the operation\", () => {} );",
    ""
  ].join( "\n" ));
  fWrite( "src/a.js", [
    `// @implements s-gatv01@${sHash}`,
    "// @tested-by #it-vld001",
    "module.exports = () => true;", ""
  ].join( "\n" ));
  const aRemap = spawnSync( process.execPath, [ sPathConcord, "remap" ], {
    cwd: sDirRoot, encoding: "utf8"
  });
  expect( aRemap.status ).toBe( 0 );

  const aStrict = faRun([]);
  expect( aStrict.cExit ).toBe( 1 );
  expect( aStrict.sOut ).toContain( "src/a.js" );
  expect( aStrict.sOut ).toContain( "run concord migrate test-refine --next" );

  const aOptedOut = faRun([
    "--allow-file-wide", "--allow-uncovered-code"
  ]);
  expect( aOptedOut.cExit ).toBe( 2 );
  expect( aOptedOut.sErr ).toContain( "usage: concord validate" );

  fWrite( "test/a.test.js", [
    "// @spec specs/a.md",
    "// @proves s-missing",
    "/* {#it-vld001} */ test( \"checks the operation\", () => {} );",
    ""
  ].join( "\n" ));
  const aStaleWithFlags = faRun([]);
  expect( aStaleWithFlags.cExit ).toBe( 1 );
  expect( aStaleWithFlags.sOut ).toMatch( /\(8\).*test\/a\.test\.js:2/ );
});
