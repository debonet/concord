"use strict";

const { fvaNoCodeForChecks } = require( "../scripts/human-check-analysis.js" );

const faCheck = ( sId ) => ({ aMarker: { sId } });

// @spec modules/module-df1928771e9f36ba/specs/human-check-analysis.md
// @proves s-va4f7i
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
