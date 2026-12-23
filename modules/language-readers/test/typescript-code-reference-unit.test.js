// @spec specs/concord-process.md
"use strict";

// @proves s-z7g07z
/* {#ut-evtcud} */ test( "TypeScript masks JSX-expression comments before code-reference parsing", () => {
  const fvaCodeReference = jest.fn(( aFile ) => aFile.sText);
  jest.doMock( "../scripts/languages/javascript", () => () => ({
    fvaCodeReference
  }));
  try{
    jest.isolateModules(() => {
      const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
      const aReader = fCreateTypeScript({});
      const sHiddenComment = "/* @implements s-hidden@1234567 */";
      const sText = "const view = <Panel>{" + sHiddenComment + "}</Panel>;\n"
        + "// @implements s-visible@7654321\n";
      const sExpected = sText.replace(
        sHiddenComment, " ".repeat( sHiddenComment.length )
      );

      expect( aReader.fvaCodeReference({
        sPath: "src/view.tsx", sText
      })).toBe( sExpected );
      expect( fvaCodeReference ).toHaveBeenCalledTimes( 1 );
      expect( fvaCodeReference ).toHaveBeenCalledWith({
        sPath: "src/view.tsx", sText: sExpected
      });
      expect( sExpected ).toContain( "// @implements s-visible@7654321" );
      expect( sExpected ).not.toContain( "@implements s-hidden" );
      expect( sExpected.length ).toBe( sText.length );
    });
  } finally {
    jest.dontMock( "../scripts/languages/javascript" );
  }
});
