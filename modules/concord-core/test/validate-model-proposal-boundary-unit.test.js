"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require(
  "../../project-index/scripts/project-relationship-context.js"
);
const { fzGate } = require( "../scripts/validate.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-4z8c1q
/* {#ut-mantfy} */ test( "validation does not evaluate pending module proposals", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/validate-model-boundary-" )
  );
  try{
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ], read_directories: [ "specs" ],
      ignored_directories: [], suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.join( sDirRoot, ".concord" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, ".concord/specification-hashes.json" ),
      JSON.stringify({ version: 2, statements: {} })
    );
    const aContext = faContextModel( sDirRoot );
    let sOutput = "";
    const cExit = fzGate( aContext.reader,
      ( sText ) => { sOutput += sText; }, { bStrict: true }
    );
    assert.strictEqual( cExit, 1, sOutput );
    expect( sOutput ).toContain( "implicit whole-project module" );
    expect( sOutput ).toContain( "project declares no runtime coverage" );
    expect( sOutput ).toContain( "Modularization recommendation" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
