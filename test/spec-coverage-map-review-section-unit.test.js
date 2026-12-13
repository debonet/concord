"use strict";

const { fsReport } = require( "../scripts/spec-coverage-map.js" );

// @proves s-k46usp
// @proves s-h9g0we
// @proves s-kgz2ns
// @proves s-pywwqh
/* {#ut-bl8pbp} */ test( "review report section lists malformed, stale, discharged, and absent entries", () => {
  const aMap = {
    aMeasurement: {
      sGranularity: "test",
      sRevision: "abc1234",
      bDirty: false,
      sTime: "2026-12-09T12:00:00.000Z",
      aSuite: { root: { cPassed: 1, cFailed: 0, cSkipped: 0 }},
      vaUnmeasured: []
    },
    vaRegion: [],
    vaUnit: []
  };
  const aReview = {
    sPath: "spec-coverage-review.md",
    bAbsent: false,
    aentryForRegion: new Map(),
    vaMalformed: [{ nLine: 1, sText: "* malformed" }],
    vaStale: [{ nLine: 2, sText: "* stale" }],
    vaDischarged: [{ nLine: 3, sText: "* discharged" }]
  };

  const sReport = fsReport( aMap, aReview );
  expect( sReport ).toContain( "(c) Review file problems (3):" );
  expect( sReport ).toContain(
    "  spec-coverage-review.md:1  * malformed  (malformed)"
  );
  expect( sReport ).toContain(
    "  spec-coverage-review.md:2  * stale  "
      + "(stale: it no longer identifies a measured source region)"
  );
  expect( sReport ).toContain(
    "  spec-coverage-review.md:3  * discharged  "
      + "(discharged: a test now executes it; removable)"
  );

  const aAbsentReview = {
    ...aReview,
    bAbsent: true,
    vaMalformed: [],
    vaStale: [],
    vaDischarged: []
  };
  expect( fsReport( aMap, aAbsentReview )).toContain(
    "  spec-coverage-review.md is absent"
  );
});
