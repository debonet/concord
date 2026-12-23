"use strict";

const { fsStatusForRecord } = require(
  "../../project-index/scripts/human-check-analysis.js"
);

// @proves s-l6e4lf
// @proves s-hgd9uo
/* {#it-hca002} */ test(
  "derives unchecked, failed, passed, and stale statuses", () => {
    const aMarker = { sId: "i-abc123", sHash: "check-hash" };
    const hasher = {
      aModel: { vaCodeRef: [{
        sKind: "checks",
        sId: aMarker.sId,
        sReason: null,
        sPath: "src/save.js"
      }] },
      fsHashForCheckTarget: () => "code-hash"
    };
    const aPass = {
      sHash: aMarker.sHash,
      sVerdict: "pass",
      asHashForTarget: { "src/save.js": "code-hash" }
    };

    expect( fsStatusForRecord( null, aMarker, hasher )).toBe( "unchecked" );
    expect( fsStatusForRecord({ sVerdict: "fail" }, aMarker, hasher ))
      .toBe( "failed" );
    expect( fsStatusForRecord( aPass, aMarker, hasher )).toBe( "passed" );
    expect( fsStatusForRecord({
      ...aPass,
      asHashForTarget: { "src/save.js": "older-hash" }
    }, aMarker, hasher )).toBe( "stale" );
  }
);
