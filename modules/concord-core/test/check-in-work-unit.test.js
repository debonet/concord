"use strict";

const { fbCheckInWork } = require( "../../../test/query-test-api.js" );

// @proves s-z7gbzu
/* {#ut-1xb75m} */ test( "matches only current checks references to listed implementation paths", () => {
  const aCheck = { aMarker: { sId: "i-check1" } };
  const aRef = ( aExtra = {} ) => ({
    sKind: "checks", sReason: null, sId: "i-check1",
    sPath: "sidecars/src/a.js.concord", sPathCode: "src/a.js",
    ...aExtra
  });
  const fCheck = ( vaCodeRef, vsWork ) => fbCheckInWork(
    { aLines: { vaCodeRef } }, aCheck, vsWork
  );

  expect( fCheck([ aRef() ], [ "src/a.js" ])).toBe( true );
  expect( fCheck([ aRef({ sPathCode: undefined }) ], [ "sidecars/src/a.js.concord" ])).toBe( true );
  expect( fCheck([ aRef() ], [ "src/other.js" ])).toBe( false );
  expect( fCheck([ aRef({ sReason: "stale" }) ], [ "src/a.js" ])).toBe( false );
  expect( fCheck([ aRef({ sKind: "tested-by" }) ], [ "src/a.js" ])).toBe( false );
  expect( fCheck([ aRef({ sId: "i-other1" }) ], [ "src/a.js" ])).toBe( false );
});
