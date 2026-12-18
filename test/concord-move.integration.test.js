"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faLookupIndex } = require( "../modules/module-df1928771e9f36ba/scripts/tag-retrieval-cache.js" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/scripts/project-relationship-context.js" );
const { fzMain } = require( "../modules/module-df1928771e9f36ba/scripts/concord-move.js" );
const { fsHash } = require( "../modules/module-df1928771e9f36ba/scripts/specification-integrity-hash.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sTemp = path.resolve( __dirname, "../tmp" );
fs.mkdirSync( sTemp, { recursive: true });

// @proves s-c7f3ab
// @proves s-h4t6cp
// @proves s-k8m2vx
// @proves s-d5w8ka
// @proves s-8v2n6c
// @proves s-rm0012
// @proves s-rm0013
/* {#it-rd0qei} */ test( "preserves parsed marker identities, hashes, and source locations", () => {
  const sRoot = fs.mkdtempSync( path.join( sTemp, "concord-move-index-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fWriteConcord( sRoot, { spec_directories: [ "specs" ] });
    fs.writeFileSync( path.join( sRoot, "specs/source.md" ),
      "# Source\n\n* {#s-a1b2c3} First obligation.\n"
      + "* {#s-d4e5f6} Second obligation.\n" );
    const fLookup = ( sDir ) => faLookupIndex(
      sDir, ( sPath ) => faContextModel( sPath, { bUseParseCache: false })
    );
    const aBefore = fLookup( sRoot ).aCache;
    const aBeforeModel = faContextModel(
      sRoot, { bUseParseCache: false }
    ).aModel;
    const aBeforeMoved = new Map( aBefore.vaById ).get( "#s-a1b2c3" )[ 0 ];
    const aBeforeStayed = new Map( aBefore.vaById ).get( "#s-d4e5f6" )[ 0 ];
    const aBeforeIntegrity = new Map( aBeforeModel.vaMarker.map(( aMarker ) => [
      aMarker.sId, fsHash( aMarker, aBeforeModel.aRootRefs )
    ]));
    let sOut = "", sErr = "";
    const nExit = fzMain(
      [ "#s-a1b2c3", "specs/destination.md" ], sRoot,
      ( sText ) => { sOut += sText;}, ( sText ) => { sErr += sText;},
      { faLookupIndex: fLookup }
    );
    expect( nExit ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( sOut ).toContain( "#s-a1b2c3 specs/source.md:L3-L3 -> specs/destination.md:L1-L1" );
    expect( fs.existsSync( path.join(
      sRoot, "tmp/concord/cache/tag-lookup.json"
    ))).toBe( false );
    const aAfter = fLookup( sRoot ).aCache;
    const aAfterModel = faContextModel(
      sRoot, { bUseParseCache: false }
    ).aModel;
    const aAfterMoved = new Map( aAfter.vaById ).get( "#s-a1b2c3" )[ 0 ];
    const aAfterStayed = new Map( aAfter.vaById ).get( "#s-d4e5f6" )[ 0 ];
    expect( aAfterMoved.sHash ).toBe( aBeforeMoved.sHash );
    expect( aAfterMoved.sText ).toBe( aBeforeMoved.sText );
    expect( aAfterMoved.sPath ).toBe( "specs/destination.md" );
    expect( aAfterMoved.nLine ).toBe( 1 );
    expect( aAfterStayed.sHash ).toBe( aBeforeStayed.sHash );
    expect( aAfterStayed.sText ).toBe( aBeforeStayed.sText );
    expect( aAfterStayed.sPath ).toBe( "specs/source.md" );
    const maAfterIntegrity = new Map( aAfterModel.vaMarker.map(( aMarker ) => [
      aMarker.sId, fsHash( aMarker, aAfterModel.aRootRefs )
    ]));
    expect( maAfterIntegrity.get( "s-a1b2c3" ) )
      .toBe( aBeforeIntegrity.get( "s-a1b2c3" ));
    expect( maAfterIntegrity.get( "s-d4e5f6" ) )
      .toBe( aBeforeIntegrity.get( "s-d4e5f6" ));
    expect( fs.readFileSync( path.join( sRoot, "specs/destination.md" ), "utf8" ))
      .toContain( "First obligation." );

    const sBatchRoot = fs.mkdtempSync( path.join( sTemp, "concord-move-list-batch-" ));
    try{
      fs.mkdirSync( path.join( sBatchRoot, "specs" ), { recursive: true });
      fWriteConcord( sBatchRoot, { spec_directories: [ "specs" ] });
      const sGrouped = "# Source\n\n* {#s-a1b2c3 <arch} First.\n"
        + "  {#s-d4e5f6 <arch} Second.\n";
      fs.writeFileSync( path.join( sBatchRoot, "specs/source.md" ), sGrouped );
      const fBatchLookup = ( sDir ) => faLookupIndex(
        sDir, ( sPath ) => faContextModel( sPath, { bUseParseCache: false })
      );
      const aBatchBeforeModel = faContextModel(
        sBatchRoot, { bUseParseCache: false }
      ).aModel;
      const maBatchBeforeHash = new Map( aBatchBeforeModel.vaMarker.map(( aMarker ) => [
        aMarker.sId, fsHash( aMarker, aBatchBeforeModel.aRootRefs )
      ]));
      const nBatchExit = fzMain(
        [ "#s-a1b2c3", "#s-d4e5f6", "specs/destination.md" ], sBatchRoot,
        () => {}, ( sText ) => { sErr += sText;},
        { faLookupIndex: fBatchLookup }
      );
      expect( nBatchExit ).toBe( 0 );
      expect( sErr ).toBe( "" );
      const aBatchAfterModel = faContextModel(
        sBatchRoot, { bUseParseCache: false }
      ).aModel;
      const maBatchAfterHash = new Map( aBatchAfterModel.vaMarker.map(( aMarker ) => [
        aMarker.sId, fsHash( aMarker, aBatchAfterModel.aRootRefs )
      ]));
      expect( maBatchAfterHash.get( "s-a1b2c3" ) )
        .toBe( maBatchBeforeHash.get( "s-a1b2c3" ));
      expect( maBatchAfterHash.get( "s-d4e5f6" ) )
        .toBe( maBatchBeforeHash.get( "s-d4e5f6" ));
      expect( fs.readFileSync(
        path.join( sBatchRoot, "specs/destination.md" ), "utf8"
      )).toBe( sGrouped.slice( sGrouped.indexOf( "* {#s-a1b2c3" )));
    }
    finally{
      fs.rmSync( sBatchRoot, { recursive: true, force: true });
    }
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-k8m2vx
// @proves s-5d9c8a
/* {#it-mv13b1} */ test( "accepts parser-normalized trailing whitespace when marker hashes remain unchanged", () => {
  const sRoot = fs.mkdtempSync( path.join( sTemp, "concord-move-pointer-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fWriteConcord( sRoot, { spec_directories: [ "specs" ] });
    const sPointer = "{#p-a1b2c3 >s-d4e5f6} Pointer payload.\n  \n";
    fs.writeFileSync( path.join( sRoot, "specs/source.md" ),
      "# Source\n\n" + sPointer + "{#s-d4e5f6} Target statement.\n" );
    const fLookup = ( sDir ) => faLookupIndex(
      sDir, ( sPath ) => faContextModel( sPath, { bUseParseCache: false })
    );
    const aBefore = fLookup( sRoot ).aCache;
    const aBeforePointer = new Map( aBefore.vaById ).get( "#p-a1b2c3" )[ 0 ];
    let sOut = "", sErr = "";
    const nExit = fzMain(
      [ "#p-a1b2c3", "specs/destination.md" ], sRoot,
      ( sText ) => { sOut += sText;}, ( sText ) => { sErr += sText;},
      { faLookupIndex: fLookup }
    );
    expect( nExit ).toBe( 0 );
    expect( sErr ).toBe( "" );
    const aAfter = fLookup( sRoot ).aCache;
    const aAfterPointer = new Map( aAfter.vaById ).get( "#p-a1b2c3" )[ 0 ];
    expect( aAfterPointer.sHash ).toBe( aBeforePointer.sHash );
    expect( aAfterPointer.sPath ).toBe( "specs/destination.md" );
    expect( fs.readFileSync( path.join( sRoot, "specs/destination.md" ), "utf8" ))
      .toContain( sPointer );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
