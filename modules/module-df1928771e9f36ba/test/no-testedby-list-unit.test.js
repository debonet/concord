"use strict";

const { aListNoTestedBy } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-sw5amm
/* {#ut-61a5fo} */ test( "reports an implementation file without a test link by path", () => {
  const aFile = { sPath: "src/untested.js", sPathCode: "src/untested.js" };

  expect( aListNoTestedBy.fsLine( aFile )).toBe( "src/untested.js" );
  expect( aListNoTestedBy.faPlace( aFile )).toEqual({
    sPath: "src/untested.js", nLine: 1
  });
});
