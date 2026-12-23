"use strict";

const { fvaCheckWorklist } = require( "../../../test/query-test-api.js" );

const faCheck = ( sId, sStatus, sPath, nLine, sReset ) => ({
  aMarker: { sId, sHash: "hash-" + sId, sPath, nLine },
  sPath,
  sStatus,
  vaRecord: sReset === null ? [] : [{ sVerdict: "reset", sDate: sReset }]
});

// @proves s-ikjpbw
// @proves s-z7gbzu
// @proves s-97jgxt
/* {#ut-tqf36c} */ test( "selects unchecked and stale checks and orders work files first", () => {
  const vaCheck = [
    faCheck( "i-done01", "passed", "spec/done.md", 1, null ),
    faCheck( "i-fail01", "failed", "spec/fail.md", 1, null ),
    faCheck( "i-later1", "unchecked", "spec/b.md", 4, "2026-03-02" ),
    faCheck( "i-work01", "stale", "spec/z.md", 9, "2026-03-04" ),
    faCheck( "i-earlier", "stale", "spec/a.md", 1, "2026-03-01" ),
    faCheck( "i-same02", "unchecked", "spec/a.md", 3, "2026-03-01" ),
    faCheck( "i-same01", "unchecked", "spec/a.md", 2, "2026-03-01" )
  ];
  const aModel = {
    aLines: {
      vaCheck,
      vaCodeRef: [{
        sKind: "checks", sReason: null, sId: "i-work01",
        sPath: "src/worker.js"
      }]
    },
    avaMarkerForId: new Map( vaCheck.map(( aCheck ) => [
      aCheck.aMarker.sId, [ aCheck.aMarker ]
    ]))
  };

  expect( fvaCheckWorklist( aModel, [ "src/worker.js" ]).map(( aCheck ) => [
    aCheck.aMarker.sId, aCheck.bWork, aCheck.sDateReset
  ])).toEqual([
    [ "i-work01", true, "2026-03-04" ],
    [ "i-earlier", false, "2026-03-01" ],
    [ "i-same01", false, "2026-03-01" ],
    [ "i-same02", false, "2026-03-01" ],
    [ "i-later1", false, "2026-03-02" ]
  ]);
});
