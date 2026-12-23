"use strict";

const { faTestMethods } = require(
  "../scripts/project-source-tests.js"
);
// @proves s-te9wza
// @proves s-bnd010
// @proves s-tlwlzr
// @proves s-kp16mu
// @proves s-shxv5z
// @proves s-5c8nup
// @proves s-76vj6d
// @proves s-3oxidy
/* {#ut-d4zkwp} */ test( "discovers language-recognized suite files and adds explicit test files", () => {
  const aReader = {
    aConfig: {
    vsLanguage: [ "javascript", "bash", "rust" ],
    vaSuite: [{ vsDir: [ "test" ] }],
    vsPathTest: [
      "test/one.test.js", "fixtures/manual.js", "fixtures/manual.rs",
      "checks/manual.sh"
    ],
    vsDirIgnored: []
    }
  };
  Object.assign( aReader, faTestMethods({
    maLanguage: new Map([ "javascript", "bash", "rust" ].map(( sName ) => [
      sName, { sName, fbHasTestFiles: () => true }
    ])),
    fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" ),
    fbTestPathForLanguage: ( aLanguage, sPath ) => (
      aLanguage.sName === "javascript"
        ? /\.test\.js$/.test( sPath )
        : false
    ),
    faLanguageForPath: () => null,
    faOverlay: () => null
  }));
  aReader.configReader = {
    fvsDirExpanded: ( sPattern ) => [ sPattern ]
  };
  aReader.fvsDirExpanded = ( vsDir ) => vsDir.flatMap(( sPattern ) => (
    aReader.configReader.fvsDirExpanded( sPattern )
  ));
  aReader.fvsPathUnder = ( sDir, fbKeep ) => [
    "test/one.test.js", "test/helper.js", "test/nested/two.test.js"
  ].filter( fbKeep );
  aReader.fvaFile = ( vsPath ) => vsPath.map(( sPath ) => ({ sPath, sText: "" }));
  aReader.fsKind = () => null;

  expect( aReader.fvaTest().map(( aFile ) => [
    aFile.sPath, aFile.bExplicitTest
  ])).toEqual([
    [ "test/one.test.js", true ],
    [ "test/nested/two.test.js", false ],
    [ "fixtures/manual.js", true ],
    [ "fixtures/manual.rs", true ],
    [ "checks/manual.sh", true ]
  ]);
});
