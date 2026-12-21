"use strict";

const { fsSupersession } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-nx9ksh
// @proves s-e7c28b
/* {#ut-72ff7n} */ test( "prints the supersession chain from its starting motive to the current one", () => {
  const aOld = { sType: "m", sId: "m-blue", sPath: "intent/colors.md", nLine: 3 };
  const aMiddle = {
    sType: "m", sId: "m-red", sPath: "intent/colors.md", nLine: 5
  };
  const aCurrent = {
    sType: "m", sId: "m-green", sPath: "intent/colors.md", nLine: 7
  };
  const aModel = { vaSupersession: [
    { sOld: "m-blue", aOld, sNew: "m-red", aNew: aMiddle },
    { sOld: "m-red", aOld: aMiddle, sNew: "m-green", aNew: aCurrent }
  ] };

  expect( fsSupersession( aModel, aOld )).toBe(
    "m-blue  intent/colors.md:3  superseded by  m-red  intent/colors.md:5\n"
      + "m-red  intent/colors.md:5  superseded by  m-green  intent/colors.md:7\n"
      + "current motive: m-green  intent/colors.md:7\n"
  );
  expect( fsSupersession({ vaSupersession: [] }, aCurrent )).toBe(
    "current motive: m-green  intent/colors.md:7\n"
  );
  expect( fsSupersession({ vaSupersession: [] }, {
    sId: "g-wrong1", sType: "g"
  })).toBe( "query: g-wrong1 is a line of type guidance (g)\n" );
});
