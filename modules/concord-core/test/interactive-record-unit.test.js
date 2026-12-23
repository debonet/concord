"use strict";

const { faRecordFor } = require( "../../../test/query-test-api.js" );

// @proves s-khw3hm
// @proves s-ggobif
/* {#ut-fz1ey8} */ test( "verdict records preserve the marker, verdict, note, date and current checked targets", () => {
  jest.useFakeTimers().setSystemTime( new Date( "2026-12-10T12:00:00Z" ));
  try{
    const aMarker = { sId: "i-check1", sHash: "abc1234" };
    const asCalls = [];
    const hasher = {
      aModel: { vaCodeRef: [
        { sKind: "checks", sReason: null, sId: "i-check1", sPathCode: "src/a.js" },
        { sKind: "checks", sReason: null, sId: "i-check1", sPath: "src/a.js" },
        { sKind: "checks", sReason: "unresolved", sId: "i-check1", sPath: "src/stale.js" },
        { sKind: "implements", sReason: null, sId: "i-check1", sPath: "src/not-checked.js" },
        { sKind: "checks", sReason: null, sId: "i-other", sPath: "src/other.js" }
      ] },
      fsHashForCheckTarget: ( sPath, sId ) => {
        asCalls.push([ sPath, sId ]);
        return "hash-" + sPath;
      }
    };

    expect( faRecordFor( aMarker, hasher, "unable", "device unavailable" )).toEqual({
      sId: "i-check1",
      sHash: "abc1234",
      sVerdict: "unable",
      sDate: "2026-12-10",
      sNote: "device unavailable",
      asHashForTarget: { "src/a.js": "hash-src/a.js" }
    });
    expect( asCalls ).toEqual([ [ "src/a.js", "i-check1" ] ]);
  }
  finally{
    jest.useRealTimers();
  }
});
