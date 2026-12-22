"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);
const aRegistry = faCreateLanguageRegistry({
  ftCommentAt: jest.fn(() => [ 0, "// note", " note" ]),
  fsNormal: ( sText ) => sText,
  fsCodeNormal: ( sText ) => sText,
  fvnLineStart,
  fnLineAt,
  fsPosix: ( sPath ) => sPath,
  fvaMisplacedForFile: () => []
});

// @proves s-82q5dm
// @proves s-k9xdwy
/* {#ut-urtj3p} */ test( "returns supported-language comments and ignores code text", () => {
  const vaReader = Array.from( aRegistry.maLanguage.values());
  expect( vaReader.map(( aReader ) => aReader.sName )).toEqual([
    "javascript", "typescript", "css", "html", "rust", "bash"
  ]);
  expect( vaReader.every(( aReader ) => (
    typeof aReader.ftComments === "function"
  ))).toBe( true );

  const sText = "// @implements s-abc123@abcdef0\n"
    + "const value = 1; /* @tested-by #ut-abcdef */\n"
    + "const message = \"// @checks\";\n";
  expect( aRegistry.faLanguageForPath( "src/a.js", sText ).ftComments({
    sPath: "src/a.js", sText
  })).toEqual([
    [ 0 ], [ sText.indexOf( "/*" ) ]
  ]);

  expect( aRegistry.faLanguageForPath( "src/unsupported.txt", sText ))
    .toBeNull();
});
