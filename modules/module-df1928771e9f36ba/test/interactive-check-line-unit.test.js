"use strict";

const { fvsLineForCheck } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-w0n91e
/* {#ut-0se9p8} */ test( "interactive check lines expose the action and expected result", () => {
  expect( fvsLineForCheck({
    aMarker: { nLine: 14, sId: "i-check1" },
    sStatus: "unchecked",
    aRecordLast: null,
    sDo: "open the page",
    sLook: "a green box"
  })).toEqual([
    "  14  i-check1  unchecked  -  Do: open the page  Look for: a green box"
  ]);
});

// @proves s-w0n91e
/* {#ut-kb5a7c} */ test( "interactive check lines retain the last verification date", () => {
  expect( fvsLineForCheck({
    aMarker: { nLine: 28, sId: "i-check2" },
    sStatus: "passed",
    aRecordLast: { sDate: "2026-12-10" },
    sDo: "submit the form",
    sLook: "a confirmation"
  })).toEqual([
    "  28  i-check2  passed  2026-12-10  Do: submit the form  Look for: a confirmation"
  ]);
});
