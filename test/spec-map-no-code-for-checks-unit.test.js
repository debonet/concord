"use strict";

const { fvaNoCodeForChecks } = require( "../scripts/spec-map-index.js" );

const faCheck = ( sId ) => ({ aMarker: { sId } });

// @proves s-ocpfpw
// @proves s-ol2dmr
/* {#ut-15b3lv} */ test( "selects checks without a matching implementation reference", () => {
  const aFirst = faCheck( "i-check1" );
  const aSecond = faCheck( "i-check2" );
  const aThird = faCheck( "i-check3" );

  expect( fvaNoCodeForChecks(
    [ aFirst, aSecond, aThird ],
    [ { sId: "i-check2" }, { sId: "i-unrelated" } ]
  )).toEqual([ aFirst, aThird ]);
  expect( fvaNoCodeForChecks([ aFirst, aSecond ], [])).toEqual([
    aFirst, aSecond
  ]);
  expect( fvaNoCodeForChecks([], [{ sId: "i-check2" }])).toEqual([]);
});
