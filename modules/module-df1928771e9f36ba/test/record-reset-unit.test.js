"use strict";

const { fvaRecordReset } = require( "../../../test/query-test-api.js" );

const faCheck = ( sId, sHash, sStatus, vaRecord ) => ({
  aMarker: { sId, sHash },
  sStatus,
  vaRecord,
  aRecordLast: vaRecord.length === 0 ? null : vaRecord[ vaRecord.length - 1 ]
});

// @proves s-32o5r7
// @proves s-d0p52k
/* {#ut-215sdh} */ test( "selects stale and unrecorded checks with reset reasons", () => {
  const aModel = {
    aLines: {
      vaCheck: [
        faCheck( "i-reworded", "new-hash", "stale", [{ sHash: "old-hash" }] ),
        faCheck( "i-code", "same-hash", "stale", [{ sHash: "same-hash" }] ),
        faCheck( "i-new", "new-check", "unchecked", [] ),
        faCheck( "i-passed", "same", "passed", [{ sHash: "same" }] ),
        faCheck( null, "missing-id", "stale", [] ),
        faCheck( "i-duplicate", "duplicate", "stale", [])
      ],
      hasher: { aModel: { vaCodeRef: [] } }
    },
    avaMarkerForId: new Map([
      [ "i-reworded", [{ sId: "i-reworded" }]],
      [ "i-code", [{ sId: "i-code" }]],
      [ "i-new", [{ sId: "i-new" }]],
      [ "i-passed", [{ sId: "i-passed" }]],
      [ "i-duplicate", [{}, {}]]
    ])
  };

  const vaReset = fvaRecordReset( aModel );
  expect( vaReset ).toHaveLength( 3 );
  expect( vaReset.map(( aRecord ) => ({
    sId: aRecord.sId,
    sHash: aRecord.sHash,
    sVerdict: aRecord.sVerdict,
    sNote: aRecord.sNote,
    asHashForTarget: aRecord.asHashForTarget,
    sReason: aRecord.sReason
  }))).toEqual([
    {
      sId: "i-reworded", sHash: "new-hash", sVerdict: "reset",
      sNote: "", asHashForTarget: {}, sReason: "reworded"
    },
    {
      sId: "i-code", sHash: "same-hash", sVerdict: "reset",
      sNote: "", asHashForTarget: {}, sReason: "code"
    },
    {
      sId: "i-new", sHash: "new-check", sVerdict: "reset",
      sNote: "", asHashForTarget: {}, sReason: "new"
    }
  ]);
  expect( vaReset.every(( aRecord ) => (
    aRecord.sDate === new Date().toISOString().slice( 0, 10 )
  ))).toBe( true );
});
