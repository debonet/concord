"use strict";

// @proves s-5sx69i
/* {#ut-mwqd6g} */ test( "named-function path dispatch forwards to the selected reader", () => {
  const vaExpected = [{ sName: "stubbed", nStartLine: 1, nEndLine: 1 }];
  const fvaNamedFunctionForPath = jest.fn(() => vaExpected);
  const fCreateJavascript = Object.assign(
    () => ({}),
    {
      fbCanReadPath: ( sPath ) => sPath.endsWith( ".js" ),
      fvaNamedFunctionForPath
    }
  );
  jest.doMock( "../scripts/languages/javascript", () => fCreateJavascript );

  try {
    jest.isolateModules(() => {
      const aLanguages = require( "../scripts/languages/index" );
      const sText = "const real = () => true;";
      expect( aLanguages.fvaNamedFunctionForPath( sText, "src/file.js" ))
        .toBe( vaExpected );
      expect( fvaNamedFunctionForPath ).toHaveBeenCalledWith( sText, "src/file.js" );
    });
  }
  finally {
    jest.dontMock( "../scripts/languages/javascript" );
  }
});
