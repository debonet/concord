// @spec specs/concord-process.md
"use strict";

// @proves s-qkq11z
/* {#ut-5ru6xo} */ test( "TypeScript forwards test-wrapper arguments and result", () => {
  const sExpected = "the JavaScript reader's wrapper";
  const fWrapper = jest.fn(() => sExpected);
  jest.doMock( "../scripts/languages/javascript", () => () => ({
    freCallWrapper: fWrapper
  }));
  try{
    jest.isolateModules(() => {
      const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
      const aReader = fCreateTypeScript({});
      const aSource = { asnComment: new Set([ 2 ]) };
      const aHeader = { nLineCode: 4, nLineDoc: 1 };

      expect( aReader.freCallWrapper( aSource, aHeader )).toBe( sExpected );
      expect( fWrapper ).toHaveBeenCalledTimes( 1 );
      expect( fWrapper ).toHaveBeenCalledWith( aSource, aHeader );
    });
  } finally {
    jest.dontMock( "../scripts/languages/javascript" );
  }
});
