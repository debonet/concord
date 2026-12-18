"use strict";

const assert = require( "assert" );
const { fvaUnitTestStructureBad } = require(
  "../scripts/unit-test-structure-analysis.js"
);

// @proves s-2e9b6c
// @proves s-3jeh04
/* {#ut-d8r2m1} */ test(
  "unit test structure requires one implementation region in one module", () => {
  const aUnit = ( nFirstLine, sUnitId ) => ({
    sKind: "test", sTestKind: "unit", sUnitId, nFirstLine,
    nStart: nFirstLine * 10, nEnd: nFirstLine * 10 + 5
  });
  const aImpl = ( sPath, sId, sImplementationId ) => ({
    sReason: null, sPathCode: sPath, sId, sImplementationId,
    nSourceStartLine: 1, nSourceEndLine: 5
  });
  const aTestedBy = ( sPath, sTestUnitId ) => ({
    sReason: null, sPathCode: sPath, sTestPath: "test/units.test.js",
    sTestUnitId, sTestKind: "unit",
    nSourceStartLine: 1, nSourceEndLine: 5
  });
  const fModel = ( vaCall, vaImplements = [], vaTestedBy = [], vaLink = []) => ({
    aLines: { vaImplements, vaTestedBy },
    vaTestParsed: [{ sPath: "test/units.test.js", vaCall, vaLink }]
  });

  const aValid = fModel(
    [ aUnit( 10, "ut-valid1" ) ],
    [ aImpl( "src/a.js", "s-a", "11111111" ) ],
    [ aTestedBy( "src/a.js", "ut-valid1" ) ],
    [{ sReason: null, nRegionStart: 100, nRegionEnd: 105,
      aStmt: { sId: "s-a" } }]
  );
  expect( fvaUnitTestStructureBad( aValid )).toEqual([]);

  const aNoRegion = fModel([
    aUnit( 30, "ut-nope30" ), aUnit( 10, "ut-nope10" )
  ]);
  expect( fvaUnitTestStructureBad( aNoRegion )).toEqual([
    { sPath: "test/units.test.js", nLine: 10,
      sProblem: "unit test #ut-nope10 must name exactly one implementation region; found 0" },
    { sPath: "test/units.test.js", nLine: 30,
      sProblem: "unit test #ut-nope30 must name exactly one implementation region; found 0" }
  ]);

  const aMultipleRegions = fModel(
    [ aUnit( 20, "ut-multi1" ) ],
    [ aImpl( "src/a.js", "s-a", "11111111" ),
      aImpl( "src/b.js", "s-b", "22222222" ) ],
    [ aTestedBy( "src/a.js", "ut-multi1" ),
      aTestedBy( "src/b.js", "ut-multi1" ) ],
    [ { sReason: null, nRegionStart: 200, nRegionEnd: 205,
        aStmt: { sId: "s-a" } },
      { sReason: null, nRegionStart: 200, nRegionEnd: 205,
        aStmt: { sId: "s-b" } } ]
  );
  expect( fvaUnitTestStructureBad( aMultipleRegions )).toEqual([
    { sPath: "test/units.test.js", nLine: 20,
      sProblem: "unit test #ut-multi1 must name exactly one implementation region; found 2" }
  ]);
});

// @proves s-efynm1
// @proves s-f8d5fw
// @proves s-zujel9
// @proves s-r3l8q2
// @proves s-8mrscu
// @proves s-baoai8
/* {#ut-3626e8} */ test(
  "unit identity validation requires one implementation region in "
    + "one module", () => {
  const aUnit = {
    sPath: "test/unit.test.js", sPathSidecar: null, sSideProblem: null,
    vaTestIdentity: [{ sId: "ut-unit01", sKind: "unit", bWell: true,
      nLine: 2, nStart: 0, sText: "{#ut-unit01}" }],
    vaCall: [{ sKind: "test", sUnitId: "ut-unit01", sTestKind: "unit",
      vaIdentity: [{ sId: "ut-unit01", sKind: "unit", bWell: true,
        nLine: 2, nStart: 0, sText: "{#ut-unit01}" }],
      nFirstLine: 2, nLine: 1, nIdentityLine: 2, nStart: 0, nEnd: 20 }],
    vaLink: [
      { sReason: null, nRegionStart: 0, nRegionEnd: 20,
        aStmt: { sId: "s-one" } },
      { sReason: null, nRegionStart: 0, nRegionEnd: 20,
        aStmt: { sId: "s-two" } }
    ]
  };
  const aGoodModel = {
    vaTestParsed: [ aUnit ], vaMarker: [],
    aLines: {
      vaImplements: [
        { sReason: null, sId: "s-one", sImplementationId: "im-one",
          sPath: "src/one.js", nSourceStartLine: 2, nSourceEndLine: 5 },
        { sReason: null, sId: "s-two", sImplementationId: "im-one",
          sPath: "src/one.js", nSourceStartLine: 2, nSourceEndLine: 5 },
        { sReason: null, sId: "s-unrelated", sImplementationId: "im-other",
          sPath: "src/one.js", nSourceStartLine: 5, nSourceEndLine: 8 }
      ],
      vaTestedBy: [
        { sReason: null, sTestUnitId: "ut-unit01",
          sTestKind: "unit", sPath: "src/one.js",
          sTestPath: "test/unit.test.js",
          nSourceStartLine: 2, nSourceEndLine: 8 },
        { sReason: null, sTestUnitId: "ut-unit01",
          sTestKind: "unit", sPath: "src/one.js",
          sTestPath: "test/unit.test.js",
          nSourceStartLine: 2, nSourceEndLine: 8 }
      ]
    }, vaCode: []
  };
  const aNoProofIntersection = {
    ...aGoodModel,
    vaTestParsed: [{ ...aUnit, vaLink: [{ sReason: null,
      nRegionStart: 0, nRegionEnd: 20,
      aStmt: { sId: "s-not-implemented" } }] }]
  };
  assert.ok( fvaUnitTestStructureBad( aNoProofIntersection ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 0"
    )
  )));
  const aUnresolvedTestedBy = {
    ...aGoodModel,
    aLines: {
      ...aGoodModel.aLines,
      vaTestedBy: aGoodModel.aLines.vaTestedBy.map(( aRef ) => ({
        ...aRef, sReason: "stale test link"
      }))
    }
  };
  assert.ok( fvaUnitTestStructureBad( aUnresolvedTestedBy ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 0"
    )
  )));

  const aTwoRegionModel = {
    ...aGoodModel,
    aLines: {
      vaImplements: [
        aGoodModel.aLines.vaImplements[ 0 ],
        { sReason: null, sId: "s-two", sImplementationId: "im-two",
          sPath: "src/two.js", nSourceStartLine: 2, nSourceEndLine: 5 }
      ],
      vaTestedBy: [
        aGoodModel.aLines.vaTestedBy[ 0 ],
        { ...aGoodModel.aLines.vaTestedBy[ 0 ], sPath: "src/two.js" }
      ]
    }, vaCode: []
  };
  assert.ok( fvaUnitTestStructureBad( aTwoRegionModel ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 2"
    )
  )));
  const aRepeatedStatementModel = {
    ...aGoodModel,
    aLines: {
      vaImplements: [
        { ...aGoodModel.aLines.vaImplements[ 0 ],
          sImplementationId: "im-one-b", nSourceStartLine: 5,
          nSourceEndLine: 8 },
        { ...aGoodModel.aLines.vaImplements[ 0 ],
          sImplementationId: "im-one-c", nSourceStartLine: 8,
          nSourceEndLine: 11 }
      ],
      vaTestedBy: [{ ...aGoodModel.aLines.vaTestedBy[ 0 ],
        nSourceStartLine: 2, nSourceEndLine: 11 }]
    }
  };
  assert.ok( fvaUnitTestStructureBad( aRepeatedStatementModel ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 2"
    )
  )));
  assert.ok( fvaUnitTestStructureBad({ ...aGoodModel,
    aLines: { vaImplements: [], vaTestedBy: [] }
  }).some(( aEntry ) => aEntry.sProblem ===
    "unit test #ut-unit01 must name exactly one implementation region; "
      + "found 0" ));
  assert.deepStrictEqual( fvaUnitTestStructureBad({
    ...aGoodModel,
    aModuleMap: { modules: [] }
  }), [] );
});
