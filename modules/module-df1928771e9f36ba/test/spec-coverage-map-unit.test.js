"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fbDischarging,
  fsMarkStale,
  fsVerdictFor,
  faMapJoined
} = require( "../scripts/spec-coverage-map.js" );
const { fsSha1 } = require( "../scripts/spec-coverage-collect.js" );
const sDirRoot = path.join( __dirname, "../../.." );

// @proves s-vqckkr
// @proves s-2ggdsa
/* {#ut-0nzfj9} */ test( "fbDischarging uses execution for missing-test and proof for unspecified", () => {
  expect( fbDischarging(
    { sVerdict: "missing-test" }, { vnUnit: [ 0 ], vsIdStmt: [] }
  )).toBe( true );
  expect( fbDischarging(
    { sVerdict: "missing-test" }, { vnUnit: [], vsIdStmt: [ "s-a" ] }
  )).toBe( false );
  expect( fbDischarging(
    { sVerdict: "unspecified" }, { vnUnit: [ 0 ], vsIdStmt: [] }
  )).toBe( false );
  expect( fbDischarging(
    { sVerdict: "unspecified" }, { vnUnit: [], vsIdStmt: [ "s-a" ] }
  )).toBe( true );
});

// @proves s-5d2c66
/* {#ut-916is1} */ test( "fsMarkStale distinguishes stale source paths and regions", () => {
  const aMap = { absStale: new Map([
    [ "src/current.js", false ],
    [ "src/stale.js", true ]
  ])};
  expect( fsMarkStale( aMap, "src/current.js" )).toBe( "" );
  expect( fsMarkStale( aMap, "src/stale.js" )).toBe( "  [stale measurement]" );
  expect( fsMarkStale( aMap, { bStale: false })).toBe( "" );
  expect( fsMarkStale( aMap, { bStale: true }))
    .toBe( "  [stale measurement]" );
});

// @proves s-vqckkr
/* {#ut-qeuvzx} */ test( "fsVerdictFor returns the classification for a matching region", () => {
  const aRegion = {};
  const aOther = {};
  const aReview = {
    aentryForRegion: new Map([
      [ aRegion, { sVerdict: "missing-test" }]
    ])
  };
  expect( fsVerdictFor( aReview, aRegion )).toBe( "missing-test" );
  expect( fsVerdictFor( aReview, aOther )).toBe( null );
});

// @proves s-c0jwlj
// @proves s-jgxw8n
/* {#ut-s1hym2} */ test( "faMapJoined attributes regions only to current proofs from measured units", () => {
  const sPathTest = "modules/module-df1928771e9f36ba/test/spec-coverage-map-unit.test.js";
  const sPathSource = "modules/module-df1928771e9f36ba/scripts/spec-coverage-map.js";
  const aMeasurement = {
    vaUnit: [{
      sSuite: "unit",
      sPathTest,
      sName: "widget unit",
      nSourceLine: 2,
      nSourceColumn: 1,
      vnLineFrame: [ 2 ],
      bAttributionIncomplete: false
    }],
    aTestFile: {
      [ sPathTest ]: {
        sHash: fsSha1( fs.readFileSync( path.join( sDirRoot, sPathTest ), "utf8" ))
      }
    },
    aFile: {
      [ sPathSource ]: {
        sHash: fsSha1( fs.readFileSync( path.join( sDirRoot, sPathSource ), "utf8" ))
      }
    },
    vaRegion: [{ sPath: sPathSource, vnUnit: [ 0 ] }]
  };
  const aCall = {
    nLine: 1,
    sName: "widget unit",
    sUnitId: "ut-fixtur",
    sTestKind: "unit",
    vaStmt: [{ sId: "s-current" }],
    asOwner: new Set([ "specs/widget.md" ])
  };
  const aTestIndex = new Map([[ sPathTest, {
    vaPlace: [{ nLineFirst: 2, nLineLast: 2, nColumnFirst: 1, aCall }],
    vnLineStart: [ 0, 0 ]
  }]]);

  const aCurrent = faMapJoined({
    sDirRoot, aMeasurement, aLinks: { aTestIndex }
  });

  expect( aCurrent.vaRegion[ 0 ]).toMatchObject({
    bStale: false,
    vsTestTag: [ "#ut-fixtur" ],
    vsIdStmt: [ "s-current" ],
    vsOwner: [ "specs/widget.md" ]
  });

  aCall.vaStmt = [];
  const aWithoutCurrentProof = faMapJoined({
    sDirRoot, aMeasurement, aLinks: { aTestIndex }
  });
  expect( aWithoutCurrentProof.vaRegion[ 0 ].vsIdStmt ).toEqual([]);
});
