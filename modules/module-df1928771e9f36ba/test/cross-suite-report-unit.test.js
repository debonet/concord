"use strict";

const { fsCrossSuite } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-model.md
// @proves s-1yuomz
// @proves s-3oxidy
// @proves s-b21zr4
// @proves s-zybg31
/* {#ut-hpdbe6} */ test( "lists only valid statements whose links span configured test suites", () => {
  const aCross = {
    sId: "s-cross1", sType: "s", sPath: "specs/a.md", nLine: 5,
    bMalformed: false
  };
  const aSingleSuite = {
    sId: "s-single1", sType: "s", sPath: "specs/a.md", nLine: 7,
    bMalformed: false
  };
  const aMalformed = {
    sId: "s-bad001", sType: "s", sPath: "specs/a.md", nLine: 9,
    bMalformed: true
  };
  const aModel = {
    vaMarker: [ aCross, aSingleSuite, aMalformed ],
    avaMarkerForId: new Map([
      [ "s-cross1", [ aCross ] ],
      [ "s-single1", [ aSingleSuite ] ],
      [ "s-bad001", [ aMalformed ] ]
    ]),
    vaLink: [
      {
        aStmt: aCross, sPath: "test/unit/one.test.js", nLine: 1,
        nRegionStart: 2, nRegionEnd: 4
      },
      {
        aStmt: aCross, sPath: "packages/web/test/one.test.js", nLine: 3,
        nRegionStart: 4, nRegionEnd: 6
      },
      {
        aStmt: aSingleSuite, sPath: "test/unit/one.test.js", nLine: 7,
        nRegionStart: 8, nRegionEnd: 10
      },
      {
        aStmt: aSingleSuite, sPath: "test/unit/two.test.js", nLine: 1,
        nRegionStart: 2, nRegionEnd: 4
      }
    ],
    vaCallTest: [
      { sPath: "test/unit/one.test.js", nStart: 2, nEnd: 4 },
      { sPath: "packages/web/test/one.test.js", nStart: 4, nEnd: 6 },
      { sPath: "test/unit/one.test.js", nStart: 8, nEnd: 10 },
      { sPath: "test/unit/two.test.js", nStart: 2, nEnd: 4 }
    ]
  };
  const aConfig = {
    vaSuite: [
      { sName: "unit", vsDir: [ "test/unit" ] },
      { sName: "web", vsDir: [ "packages/web/test" ] }
    ]
  };

  expect( fsCrossSuite( aModel, [], aConfig )).toBe([
    "specs/a.md:5  s-cross1",
    "  test/unit/one.test.js:1",
    "  packages/web/test/one.test.js:3",
    ""
  ].join( "\n" ));

  const aRootProofAndWebGuard = {
    ...aModel,
    vaLink: [ aModel.vaLink[ 0 ] ],
    vaGuard: [{
      aStmt: aCross, sPath: "packages/web/test/guard.test.js", nLine: 11,
      nRegionStart: 12, nRegionEnd: 14
    }],
    vaCallTest: [
      aModel.vaCallTest[ 0 ],
      { sPath: "packages/web/test/guard.test.js", nStart: 12, nEnd: 13 }
    ]
  };
  expect( fsCrossSuite( aRootProofAndWebGuard, [], aConfig )).toBe( "" );
});
