"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-source-reader.js" );
const { faOverlay } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/concord-overlay.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const { TreeReader } = faSourceReader({
  ConfigReader: class {},
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  faLanguageForPath: () => null,
  faOverlay
});

// @proves s-hux5ev
// @proves s-m4fr78
// @proves s-wt7bpq
// @proves s-yecw0i
/* {#it-vqb4lt} */ test( "sidecar reader loads virtual body directives without changing targets", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-sidecars-reader-unit-" )
  );
  try{
    fWriteConcord( sDirRoot );
    fs.mkdirSync( path.join( sDirRoot, "assets" ), { recursive: true });
    const sTarget = "first\nsecond\n";
    const sSidecar = [
      "--- a/assets/data.json",
      "+++ b/assets/data.json",
      "@@ -1,0 +2,3 @@",
      "+@implements s-abcdef@1234567",
      "+@tested-by #ut-xyz789",
      "+#im-12345678",
      ""
    ].join( "\n" );
    fs.writeFileSync( path.join( sDirRoot, "assets/data.json" ), sTarget );
    fs.writeFileSync(
      path.join( sDirRoot, "assets/data.json.concord" ), sSidecar
    );

    const aReader = new TreeReader( sDirRoot, { vsDirIgnored: [] });
    const { vaSide, vaSideBad } = aReader.faSidecars(
      [ "assets/data.json.concord" ], () => false, new Set()
    );

    expect( vaSideBad ).toEqual([]);
    expect( vaSide ).toHaveLength( 1 );
    expect( vaSide[ 0 ]).toMatchObject({
      sPath: "assets/data.json",
      bSide: true,
      sPathSidecar: "assets/data.json.concord",
      sText: "first\n@implements s-abcdef@1234567\n"
        + "@tested-by #ut-xyz789\n#im-12345678\nsecond\n",
      vnLineMap: [ 1, null, null, null, 2 ]
    });
    expect( fs.readFileSync(
      path.join( sDirRoot, "assets/data.json" ), "utf8"
    )).toBe( sTarget );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
