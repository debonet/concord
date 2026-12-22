"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-hux5ev
// @proves s-m4fr78
// @proves s-wt7bpq
// @proves s-yecw0i
// @proves s-q7n51v
// @proves s-r4c9mx
/* {#ut-arr0al} */ test( "faSidecars returns mapped diffs and legacy virtual insertions for artifacts", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-fa-sidecars-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, { read_directories: [ "assets" ] });
    fs.mkdirSync( path.join( sDirRoot, "assets" ), { recursive: true });
    const sTargetDiff = "first\nsecond\n";
    const sTargetLegacy = "alpha\nbeta\n";
    const sSidecarDiff = [
      "--- a/assets/data.json",
      "+++ b/assets/data.json",
      "@@ -1,0 +2,3 @@",
      "+@implements s-abcdef@1234567",
      "+@tested-by #ut-xyz789",
      "+#im-12345678",
      ""
    ].join( "\n" );
    fs.writeFileSync( path.join( sDirRoot, "assets/data.json" ), sTargetDiff );
    fs.writeFileSync(
      path.join( sDirRoot, "assets/data.json.concord" ), sSidecarDiff
    );
    fs.writeFileSync(
      path.join( sDirRoot, "assets/legacy.json" ), sTargetLegacy
    );
    fs.writeFileSync(
      path.join( sDirRoot, "assets/legacy.json.concord" ),
      "@implements s-bbbbbb@0000000\n"
    );

    const aContext = faContextModel( sDirRoot );
    expect( aContext.sProblem ).toBe( null );
    const aReader = aContext.reader;
    const { vaSide, vaSideBad } = aReader.faSidecars([
      "assets/data.json.concord", "assets/legacy.json.concord"
    ], () => false, new Set());

    expect( vaSideBad ).toEqual([]);
    expect( vaSide ).toHaveLength( 2 );
    expect( vaSide[ 0 ]).toMatchObject({
      sPath: "assets/data.json",
      bSide: true,
      sPathSidecar: "assets/data.json.concord",
      sText: "first\n@implements s-abcdef@1234567\n"
        + "@tested-by #ut-xyz789\n#im-12345678\nsecond\n",
      vnLineMap: [ 1, null, null, null, 2 ]
    });
    expect( vaSide[ 1 ]).toMatchObject({
      sPath: "assets/legacy.json",
      bSide: true,
      sPathSidecar: "assets/legacy.json.concord",
      sText: "@implements s-bbbbbb@0000000\nalpha\nbeta\n",
      vnLineMap: [ null, 1, 2 ]
    });
    expect( fs.readFileSync(
      path.join( sDirRoot, "assets/data.json" ), "utf8"
    )).toBe( sTargetDiff );
    expect( fs.readFileSync(
      path.join( sDirRoot, "assets/legacy.json" ), "utf8"
    )).toBe( sTargetLegacy );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
