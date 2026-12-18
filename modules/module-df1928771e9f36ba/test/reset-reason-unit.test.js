"use strict";

const { fsReasonForReset } = require( "../../../test/query-test-api.js" );

// @proves s-d0p52k
/* {#ut-2a241u} */ test( "distinguishes new checks, reworded checks, and changed checked code", () => {
  const aMarker = { sHash: "current-check-hash" };

  expect( fsReasonForReset({ aRecordLast: null, aMarker })).toBe( "new" );
  expect( fsReasonForReset({
    aRecordLast: { sHash: "old-check-hash" }, aMarker
  })).toBe( "reworded" );
  expect( fsReasonForReset({
    aRecordLast: { sHash: "current-check-hash" }, aMarker
  })).toBe( "code" );
});
