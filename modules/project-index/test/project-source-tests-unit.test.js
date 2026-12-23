"use strict";

const { faTestMethods } = require( "../scripts/project-source-tests.js" );

// @proves s-t5x4n8
/* {#ut-w8d4p2} */ test( "test sidecars reject implementation scope separators", () => {
  const aMethods = faTestMethods({
    maLanguage: new Map([[ "javascript", { fbHasTestFiles: () => true } ]]),
    fsPosix: ( sPath ) => sPath,
    fbTestPathForLanguage: () => true,
    faLanguageForPath: () => ({}),
    faOverlay: () => ({
      bOk: true,
      vaDirective: [{ sText: "{#ut-abc123}", nVirtualLine: 2 }],
      vaScopeSeparator: [{ sText: "@------", nVirtualLine: 1 }],
      sText: "@------\n{#ut-abc123}\ntest( \"works\", () => {} );\n"
    })
  });
  const aReader = {
    aConfig: { vsLanguage: [ "javascript" ], vaSuite: [{ vsDir: [ "test" ] }] },
    fvsDirExpanded: ( vsDir ) => vsDir,
    fvsPathUnder: () => [ "test/side.test.js" ],
    fvaFile: () => [{ sPath: "test/side.test.js", sText: "test( \"works\" );\n" }],
    fsKind: () => "file",
    faFile: () => ({ sText: "unified diff" })
  };

  expect( aMethods.fvaTest.call( aReader )[ 0 ].sSideProblem )
    .toBe( "test sidecars may contain only test identity markers" );
});
