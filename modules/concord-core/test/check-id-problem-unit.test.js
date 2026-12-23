"use strict";

const { fsProblemForCheckId } = require( "../../../test/query-test-api.js" );

// @proves s-j0u6oi
/* {#ut-h2lch3} */ test( "accepts one interactive check and diagnoses missing, duplicate, and wrong-type ids", () => {
  const aModel = {
    avaMarkerForId: new Map([
      [ "i-good01", [{ sType: "i" }] ],
      [ "s-spec01", [{ sType: "s" }] ],
      [ "i-dup001", [{ sType: "i" }, { sType: "i" }] ]
    ])
  };

  expect( fsProblemForCheckId( aModel, "i-good01" )).toBeNull();
  expect( fsProblemForCheckId( aModel, "i-miss01" )).toBe(
    "query: no spec marks i-miss01\n"
  );
  expect( fsProblemForCheckId( aModel, "i-dup001" )).toBe(
    "query: i-dup001 is marked at 2 places\n"
  );
  expect( fsProblemForCheckId( aModel, "s-spec01" )).toBe(
    "query: s-spec01 is a line of type statement (s)\n"
  );
});
