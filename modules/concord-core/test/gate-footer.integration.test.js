"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzGate } = require( "../scripts/validate.js" );
const { fWriteConcord, fzCommandInProcess } = require(
  "../../../test/concord-fixture.js"
);

const sDirRoot = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "gate-footer-unit-" + process.pid
);

// @spec specs/concord-process.md
// @proves s-u88ict
// @proves s-217nn4
/* {#it-d1qs1x} */ test( "prints a pass line alone and counts each refusing entry", () => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fWriteConcord( sDirRoot );
  expect( fzCommandInProcess(
    [ "remap" ], sDirRoot, () => {}, () => {}
  )).toBe( 0 );
  const fRun = () => {
    let sOut = "";
    const aContext = faContextModel( sDirRoot );
    const cExit = fzGate( aContext.reader,
      ( sText ) => { sOut += sText; }, {
        vaModuleIssue: [], fvaRuntimeCoverageFinding: () => []
      }
    );
    return { cExit, sOut };
  };

  try{
    expect( fRun()).toMatchObject({ cExit: 0 });
    expect( fRun().sOut ).toMatch( /Gate: pass\n$/ );

    fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "src", "bad.js" ),
      "// @implements s-missing@0000000\nconst value = 1;\n"
    );
    const aRefused = fRun();
    const vsLine = aRefused.sOut.trimEnd().split( "\n" );
    expect( aRefused.cExit ).toBe( 1 );
    expect( vsLine.slice( 0, -1 ).some(( sLine ) => (
      sLine.includes( "src/bad.js:1" )
    ))).toBe( true );
    expect( vsLine.at( -1 )).toBe( "Gate: refused, 1 entries" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
