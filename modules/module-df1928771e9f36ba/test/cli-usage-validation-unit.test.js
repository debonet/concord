"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-6v1maj
/* {#ut-xczqqj} */ test( "rejects retired command options with usage and no output", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-cli-usage-validation-unit-" )
  );
  try{
    fWriteConcord( sDirRoot );
    const faRun = ( vsArg ) => {
      let sStdout = "";
      let sStderr = "";
      const cExit = fzMain(
        vsArg, sDirRoot,
        ( sText ) => { sStdout += sText; },
        ( sText ) => { sStderr += sText; }
      );
      return { cExit, sStdout, sStderr };
    };

    [
      [ "spec-map", "--split-parts", "unexpected" ],
      [ "spec-map", "specs/one.md", "specs/two.md" ],
      [ "spec-map", "--hash", "s-example", "specs/one.md" ],
      [ "spec-map", "--assign", "specs/one.md" ],
      [ "spec-map", "--gate", "--hash", "s-example" ]
    ].forEach(( vsArg ) => {
      const aRun = faRun( vsArg );
      expect( aRun.cExit ).toBe( 2 );
      expect( aRun.sStdout ).toBe( "" );
      expect( aRun.sStderr ).toMatch( /^usage: concord <utility>/ );
    });
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
