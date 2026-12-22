"use strict";

const { faCreateLanguageRegistry } = require( "../scripts/language-registry.js" );
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);
const path = require( "path" );

// @proves s-z5m2q7
/* {#ut-vr8x2a} */ test( "passes the configured misplaced-reference callback to each language reader", () => {
  const fvaMisplacedForFile = jest.fn(() => []);
  const aRegistry = faCreateLanguageRegistry({
    ftCommentAt: jest.fn(() => [ 0, "// note", " note" ]),
    fsNormal: ( sText ) => sText,
    fsCodeNormal: ( sText ) => sText,
    fvnLineStart,
    fnLineAt,
    fsPosix: path.posix.normalize,
    fvaMisplacedForFile
  });
  const vsExtension = {
    javascript: "js", typescript: "ts", css: "css", html: "html",
    rust: "rs", bash: "sh"
  };
  const vaReader = Array.from( aRegistry.maLanguage.values());

  expect( vaReader.every(( aReader ) => (
    typeof aReader.fvaCodeReference === "function"
  ))).toBe( true );
  vaReader.forEach(( aReader ) => {
    const aFile = {
      sPath: `src/example.${vsExtension[ aReader.sName ]}`,
      sText: "const value = 1;\n"
    };
    aReader.fvaCodeReference( aFile );
  });

  expect( fvaMisplacedForFile ).toHaveBeenCalledTimes( vaReader.length );
  vaReader.forEach(( aReader, nIndex ) => {
    expect( fvaMisplacedForFile ).toHaveBeenNthCalledWith(
      nIndex + 1,
      expect.objectContaining({ sPath: `src/example.${vsExtension[ aReader.sName ]}` }),
      expect.any( Number )
    );
  });
});
