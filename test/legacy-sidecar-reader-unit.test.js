"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @spec specs/artifact-markers.md
// @proves s-yecw0i
// @proves s-hux5ev
// @proves s-m4fr78
// @proves s-i13kgq
/* {#it-ieljb6} */ test( "loads legacy sidecar directives as a file-wide virtual insertion", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-legacy-sidecar-reader-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, { read_directories: [ "assets" ] });
    fs.mkdirSync( path.join( sDirRoot, "assets" ), { recursive: true });
    const sTarget = "first\nsecond\n";
    fs.writeFileSync( path.join( sDirRoot, "assets/data.json" ), sTarget );
    fs.writeFileSync(
      path.join( sDirRoot, "assets/data.json.concord" ),
      [
        "@implements s-abcdef@1234567",
        "@tested-by #ut-xyz789",
        "@checks i-def456@7654321",
        "@follows g-ghi789@1234567",
        ""
      ].join( "\n" )
    );
    const aContext = faContextModel( sDirRoot );
    expect( aContext.sProblem ).toBe( null );
    const aReader = aContext.reader;
    const { vaSide, vaSideBad } = aReader.faSidecars(
      [ "assets/data.json.concord" ], () => false, new Set()
    );
    const vsDirective = [
      "@implements s-abcdef@1234567",
      "@tested-by #ut-xyz789",
      "@checks i-def456@7654321",
      "@follows g-ghi789@1234567"
    ];

    expect( vaSideBad ).toEqual([]);
    expect( vaSide ).toHaveLength( 1 );
    expect( vaSide[ 0 ]).toMatchObject({
      sPath: "assets/data.json", bSide: true,
      sPathSidecar: "assets/data.json.concord"
    });
    expect( vaSide[ 0 ].sText ).toBe( vsDirective.join( "\n" ) + "\n" + sTarget );
    expect( vaSide[ 0 ].vnLineMap ).toEqual([ null, null, null, null, 1, 2 ]);
  }
  finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-wt7bpq
/* {#it-l286jf} */ test( "retains body-scoped directive additions and identity markers", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-legacy-sidecar-reader-body-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, { read_directories: [ "assets" ] });
    fs.mkdirSync( path.join( sDirRoot, "assets" ), { recursive: true });
    const sTarget = "first\nsecond\n";
    const sDiff = [
      "--- a/assets/data.json",
      "+++ b/assets/data.json",
      "@@ -1,0 +2,3 @@",
      "+@implements s-abcdef@1234567",
      "+@tested-by #ut-xyz789",
      "+#im-12345678",
      ""
    ].join( "\n" );
    fs.writeFileSync( path.join( sDirRoot, "assets/data.json" ), sTarget );
    fs.writeFileSync( path.join( sDirRoot, "assets/data.json.concord" ), sDiff );
    const aContext = faContextModel( sDirRoot );
    expect( aContext.sProblem ).toBe( null );
    const aReader = aContext.reader;
    const { vaSide, vaSideBad } = aReader.faSidecars(
      [ "assets/data.json.concord" ], () => false, new Set()
    );

    expect( vaSideBad ).toEqual([]);
    expect( vaSide ).toHaveLength( 1 );
    expect( vaSide[ 0 ].sText ).toBe(
      "first\n@implements s-abcdef@1234567\n@tested-by #ut-xyz789\n"
        + "#im-12345678\nsecond\n"
    );
    expect( vaSide[ 0 ].vnLineMap ).toEqual([ 1, null, null, null, 2 ]);
    expect( vaSide[ 0 ].vaOverlayDirective.map(( aLine ) => aLine.sText ))
      .toEqual([
        "@implements s-abcdef@1234567",
        "@tested-by #ut-xyz789",
        "#im-12345678"
      ]);
    expect( fs.readFileSync(
      path.join( sDirRoot, "assets/data.json" ), "utf8"
    )).toBe( sTarget );
  }
  finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
