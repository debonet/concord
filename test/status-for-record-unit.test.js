"use strict";

const { fsStatusForRecord } = require( "../scripts/human-check-analysis.js" );

// @spec specs/human-checks.md
// @proves s-l6e4lf
// @proves s-oy6kxo
// @proves s-32o5r7
// @proves s-zunww7
/* {#ut-e6ocd1} */ test( "derives current, stale, failed, and unchecked statuses", () => {
  const aMarker = { sId: "i-check01", sHash: "check-current" };
  const aHasher = {
    aModel: { vaCodeRef: [{
      sKind: "checks", sReason: null, sId: aMarker.sId,
      sPath: "src/checked.js"
    }] },
    fsHashForCheckTarget: () => "code-current"
  };
  const aCurrentRecord = {
    sVerdict: "pass", sHash: aMarker.sHash,
    asHashForTarget: { "src/checked.js": "code-current" }
  };

  expect( fsStatusForRecord( aCurrentRecord, aMarker, aHasher ))
    .toBe( "passed" );
  expect( fsStatusForRecord({ ...aCurrentRecord, sHash: "old-check" },
    aMarker, aHasher )).toBe( "stale" );
  expect( fsStatusForRecord({ ...aCurrentRecord,
    asHashForTarget: { "src/checked.js": "old-code" }
  }, aMarker, aHasher )).toBe( "stale" );
  expect( fsStatusForRecord({ ...aCurrentRecord, sVerdict: "fail" },
    aMarker, aHasher )).toBe( "failed" );
  expect( fsStatusForRecord( null, aMarker, aHasher )).toBe( "unchecked" );
  for( const sVerdict of [ "unable", "reopen", "reset" ] ){
    expect( fsStatusForRecord({ ...aCurrentRecord, sVerdict }, aMarker, aHasher ))
      .toBe( "unchecked" );
  }
});
