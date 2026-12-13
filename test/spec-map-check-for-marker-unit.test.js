"use strict";

const { faCheckForMarker } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map-interactive.md
// @proves s-oy6kxo
/* {#ut-rkrpgm} */ test( "selects the last record for a check id and derives its status", () => {
  const aMarker = {
    sId: "i-check01",
    sHash: "check-current",
    sPath: "specs/checks.md",
    sText: "**Do:** click the button. **Look for:** updated state."
  };
  const aOldRecord = {
    sId: "i-check01", sVerdict: "fail", sHash: "check-current",
    asHashForTarget: {}
  };
  const aOtherRecord = {
    sId: "i-other1", sVerdict: "fail", sHash: "check-current",
    asHashForTarget: {}
  };
  const aLastRecord = {
    sId: "i-check01", sVerdict: "pass", sHash: "check-current",
    asHashForTarget: {}
  };
  const aHasher = { aModel: { vaCodeRef: [] } };

  const aCheck = faCheckForMarker(
    aMarker, [ aOldRecord, aOtherRecord, aLastRecord ], aHasher
  );
  expect( aCheck.vaRecord ).toEqual([ aOldRecord, aLastRecord ]);
  expect( aCheck.aRecordLast ).toBe( aLastRecord );
  expect( aCheck.sStatus ).toBe( "passed" );
  expect([ aCheck.sDo, aCheck.sLook ]).toEqual([
    "click the button.", "updated state."
  ]);

  const aUnidentified = faCheckForMarker(
    { ...aMarker, sId: null }, [ aOldRecord ], aHasher
  );
  expect( aUnidentified.vaRecord ).toEqual([]);
  expect( aUnidentified.aRecordLast ).toBe( null );
  expect( aUnidentified.sStatus ).toBe( "unchecked" );
});
