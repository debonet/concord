"use strict";

// @proves s-jr9fxe
// @proves s-y4mlwx
// @proves s-kp5fav
const { faReview } = require( "../scripts/spec-coverage-map.js" );
const { fsHashForRegion } = require( "../scripts/spec-coverage-measure.js" );

/* {#ut-u9mag4} */ test( "faReview collects entries whose measured region is stale", () => {
  const sPath = "src/review.js";
  const aMap = {
    aMeasurement: {
      aFile: {
        [ sPath ]: { sText: "const fzTarget = () => 1;\n" }
      }
    },
    vaRegion: []
  };
  const sEntry = "* " + sPath + ":1-1 0000000 missing-test — old region hash\n";

  const aReview = faReview( sEntry, aMap, "spec-coverage-review.md" );

  expect( aReview.vaStale ).toHaveLength( 1 );
  expect( aReview.vaStale[ 0 ] ).toMatchObject({
    sPath,
    sState: "stale",
    vaRegion: []
  });
  expect( aReview.vaDischarged ).toEqual([]);
  expect( aReview.aentryForRegion ).toEqual( new Map());

  const aRegion = {
    sPath, nFirst: 1, nLast: 1, vnUnit: [], vsIdStmt: []
  };
  const sHash = fsHashForRegion(
    aMap.aMeasurement.aFile[ sPath ].sText.split( "\n" ), 1, 1
  );
  const sLiveEntry = "* " + sPath + ":1-1 " + sHash
    + " missing-test — a test is owed\n";
  const aReviewWithLiveEntry = faReview(
    sLiveEntry, { ...aMap, vaRegion: [ aRegion ]}, "spec-coverage-review.md"
  );
  expect( aReviewWithLiveEntry.aentryForRegion.get( aRegion )).toMatchObject({
    sVerdict: "missing-test",
    sState: "live"
  });

  const aAbsentReview = faReview( null, aMap, "spec-coverage-review.md" );
  expect( aAbsentReview ).toMatchObject({
    bAbsent: true,
    aentryForRegion: new Map(),
    vaMalformed: [],
    vaStale: [],
    vaDischarged: []
  });
});
