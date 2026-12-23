"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../scripts/concord-config.js" );

// @proves s-joa2po
/* {#ut-kltp5w} */ test( "configured spec patterns resolve to unique existing directories", () => {
  const sDirFixture = path.join(
    __dirname, "..", "tmp", "concord-config-directory-resolution-" + process.pid
  );
  try{
    [
      "specs/alpha", "specs/ignored", "packages/one/specs",
      "packages/one/two/specs"
    ].forEach(( sPath ) => fs.mkdirSync(
      path.join( sDirFixture, sPath ), { recursive: true }
    ));
    fs.writeFileSync( path.join( sDirFixture, "specs/not-a-directory" ), "x" );

    const reader = new ConfigReader( sDirFixture );
    const vsDirectory = reader.fvsConfiguredDirectories([
      "specs/*", "packages/*/specs", "specs/alpha", "missing/*"
    ], [ "ignored" ]);

    expect( vsDirectory.sort()).toEqual([
      "packages/one/specs", "specs/alpha"
    ]);
  } finally{
    fs.rmSync( sDirFixture, { recursive: true, force: true });
  }
});
