"use strict";

const { fsReport } = require( "../scripts/spec-coverage-map.js" );

// @proves s-6qaxu0
// @proves s-coz6kt
// @proves s-k46usp
// @proves s-h9g0we
// @proves s-kgz2ns
// @proves s-pywwqh
// @proves s-ujk1xp
// @proves s-jhyvxq
/* {#ut-6zzahy} */ test( "fsReport prints its header, four lists, review problems, and unmeasured work", () => {
  const aMap = {
    aMeasurement: {
      sGranularity: "test",
      sRevision: "abc1234",
      bDirty: false,
      sTime: "2026-12-09T12:00:00.000Z",
      vsPathExcluded: [ "scripts/jest-setup.js" ],
      aSuite: {
        root: { cPassed: 2, cFailed: 1, cSkipped: 3 }
      },
      vaUnmeasured: [
        { sKind: "node", sText: "node child.js", vnUnit: [ 0 ] },
        { sKind: "bundle", sText: "dist/app.js", vnUnit: [ 1 ] }
      ]
    },
    vaRegion: [],
    vaUnit: [
      { sLabel: "test/child.test.js:2  starts child" },
      { sLabel: "test/bundle.test.js:3  loads bundle" }
    ]
  };
  const aReview = {
    sPath: "spec-coverage-review.md",
    bAbsent: false,
    aentryForRegion: new Map(),
    vaMalformed: [{ nLine: 1, sText: "* malformed" }],
    vaStale: [{ nLine: 2, sText: "* stale" }],
    vaDischarged: [{ nLine: 3, sText: "* discharged" }]
  };

  const vsLine = fsReport( aMap, aReview ).trimEnd().split( "\n" );

  expect( vsLine.slice( 0, 3 )).toEqual([
    "granularity: test — a line executed outside any one test is attributed "
      + "to every test in its file",
    "revision: abc1234  dirty: no  measured: 2026-12-09T12:00:00.000Z",
    "root suite: 2 passed, 1 failed, 3 skipped"
  ]);
  expect( vsLine ).toContain(
    "runtime coverage exclusions: scripts/jest-setup.js"
  );
  expect( vsLine.filter(( s ) => /^\([a-d]\)/.test( s ))).toEqual([
    "(a) Uncovered (0):",
    "(b) Covered but unspecified (0):",
    "(c) Review file problems (3):",
    "(d) Unmeasured execution (2):"
  ]);
  expect( vsLine ).toContain(
    "  Node.js process exited with no coverage collected: node child.js"
  );
  expect( vsLine ).toContain( "    test  test/child.test.js:2  starts child" );
  expect( vsLine ).toContain( "  built bundle with no source map: dist/app.js" );
  expect( vsLine ).toContain( "    test  test/bundle.test.js:3  loads bundle" );
  expect( vsLine ).toContain( "  spec-coverage-review.md:1  * malformed  (malformed)" );
  expect( vsLine ).toContain(
    "  spec-coverage-review.md:2  * stale  "
      + "(stale: it no longer identifies a measured source region)"
  );
  expect( vsLine ).toContain(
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
  const aEmptyMap = {
    ...aMap,
    aMeasurement: { ...aMap.aMeasurement, vaUnmeasured: [] }
  };
  expect( fsReport( aEmptyMap, aReview )).toMatch(
    /^\(d\) Unmeasured execution \(0\):\n  none$/m
  );
});
