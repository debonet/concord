"use strict";

// @proves s-qkq11z
// @proves s-cn3oqp
// @proves s-24nin4
/* {#ut-wh4j8l} */ test( "TypeScript test-unit reader forwards its source and result", () => {
  const aSource = { sText: "test(\"case\");", reCallWrapper: null };
  const vaExpected = [{ sName: "test", nStart: 0 }];
  const fvaTestUnit = jest.fn(( aGiven ) => (
    aGiven === aSource ? vaExpected : []
  ));

  jest.doMock( "../scripts/languages/javascript", () => () => ({
    fvaTestUnit
  }));
  try{
    jest.isolateModules(() => {
      const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
      const aReader = fCreateTypeScript({});

      expect( aReader.fvaTestUnit( aSource )).toBe( vaExpected );
    });
  } finally {
    jest.dontMock( "../scripts/languages/javascript" );
  }
  expect( fvaTestUnit ).toHaveBeenCalledTimes( 1 );
  expect( fvaTestUnit ).toHaveBeenCalledWith( aSource );
});
