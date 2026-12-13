"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/spec-map.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-jduvaq
// @proves s-uffk6s
// @proves s-5d4w2n
/* {#ut-xczqqj} */ test( "rejects extra arguments with usage and no mapped output", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-cli-usage-validation-unit-" )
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
      [ "--split-parts", "unexpected" ],
      [ "specs/one.md", "specs/two.md" ],
      [ "--hash", "s-example", "specs/one.md" ],
      [ "--assign", "specs/one.md" ],
      [ "--gate", "--hash", "s-example" ]
    ].forEach(( vsArg ) => {
      const aRun = faRun( vsArg );
      expect( aRun.cExit ).toBe( 2 );
      expect( aRun.sStdout ).toBe( "" );
      expect( aRun.sStderr ).toMatch(
        /^concord: warning: spec-map is deprecated;[^\n]*\nusage: /
      );
      expect( aRun.sStderr.match( /warning: spec-map is deprecated/g )).toHaveLength( 1 );
    });
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
