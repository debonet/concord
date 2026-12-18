"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faStripMotiveHashes } = require( "../scripts/motive-hash-migration.js" );

// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-mig021
// @proves s-mig023
// @proves s-mig024
// @proves s-mig025
// @proves s-mig026
// @proves s-mig029
/* {#ut-mvh001} */ test( "motive hash migration strips references deterministically and idempotently", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/concord-motive-hash-strip-" )
  );
  fs.mkdirSync( path.join( sRoot, "intent" ));
  fs.writeFileSync( path.join( sRoot, "intent/request.md" ),
    "{#s-abc123 <m-def456@" + "1234567,m-ghi789@" + "7654321}\n" );
  fs.writeFileSync( path.join( sRoot, "binary.dat" ), Buffer.from([ 0, 1, 2 ]));
  for( const sDir of [ ".git", "node_modules", "tmp", "coverage", "dist", "build" ] ){
    fs.mkdirSync( path.join( sRoot, sDir ));
    fs.writeFileSync( path.join( sRoot, sDir, "ignored.txt" ),
      "m-def456@" + "1234567" );
  }

  const aResult = faStripMotiveHashes( sRoot );
  expect( aResult ).toEqual({
    cFiles: 1, cReferences: 2, vaChanged: [ "intent/request.md" ]
  });
  expect( fs.readFileSync( path.join( sRoot, "intent/request.md" ), "utf8" ))
    .toBe( "{#s-abc123 <m-def456,m-ghi789}\n" );
  for( const sDir of [ ".git", "node_modules", "tmp", "coverage", "dist", "build" ] ){
    expect( fs.readFileSync( path.join( sRoot, sDir, "ignored.txt" ), "utf8" ))
      .toBe( "m-def456@1234567" );
  }
  expect( faStripMotiveHashes( sRoot )).toMatchObject({
    cFiles: 0, cReferences: 0, vaChanged: []
  });
});
