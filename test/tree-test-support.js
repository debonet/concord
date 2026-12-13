"use strict";

const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );

const faMarker = ( sType, sId, sText, sPath = "specs/tree.md", nLine = 1, nOffset = 0 ) => ({
  sType, sId, sPath, nLine, nOffset, sTextRaw: sText, sTextIncluded: sText,
  sToken: `{#${sId}}`, bMalformed: false
});

const fModel = ( sMotiveText = "Human intent for a tree browser" ) => {
  const sIntent = `> {#m-aaaaaa}${sMotiveText}\n> {#d-eeeeee}A definition outside the graph nodes.\n`;
  const sSpec = "* {#s-bbbbbb}The tree browser shows linked nodes.\n"
    + "* {#s-cccccc}The browser makes the links navigable.\n"
    + "* {#s-dddddd}An unrelated isolated statement.\n";
  const aMotive = faMarker(
    "m", "m-aaaaaa", sMotiveText, "intent/tree.md", 1, sIntent.indexOf( "{#m-aaaaaa}" )
  );
  const aDefinition = faMarker(
    "d", "d-eeeeee", "A definition outside the graph nodes.", "intent/tree.md", 2,
    sIntent.indexOf( "{#d-eeeeee}" )
  );
  const aSpec = faMarker(
    "s", "s-bbbbbb", "The tree browser shows linked nodes.", "specs/tree.md", 1,
    sSpec.indexOf( "{#s-bbbbbb}" )
  );
  const aDerived = faMarker(
    "s", "s-cccccc", "The browser makes the links navigable.", "specs/tree.md", 2,
    sSpec.indexOf( "{#s-cccccc}" )
  );
  const aIsolated = faMarker(
    "s", "s-dddddd", "An unrelated isolated statement.", "specs/tree.md", 3,
    sSpec.indexOf( "{#s-dddddd}" )
  );
  const sGuidance = "Guidance lives in its own directory.";
  const aGuidance = faMarker(
    "g", "g-ffffff", sGuidance, "guidance/tree.md", 1,
    2
  );
  const sGuidanceText = `* {#g-ffffff <m-aaaaaa@0000000,<s-bbbbbb@0000000 for=fixer} ${sGuidance}\n`;
  const sTestText = "// @proves s-bbbbbb@0000000\n"
    + "/* {#ut-1234ab} */ it( \"proves a statement\", () => {} );\n"
    + "/* {#it-5678ef} */ it( \"also proves the statement\", () => {} );\n"
    + "// @guards s-cccccc@0000000\n"
    + "/* {#it-89abcd} */ it( \"guards a statement\", () => {} );\n";
  const aTest = {
    sPath: "test/tree.test.js",
    sText: sTestText,
    vaCall: [{
      sKind: "test", nLine: 1, nStart: sTestText.indexOf( "it(" ),
      nEnd: sTestText.indexOf( "\n", sTestText.indexOf( "it(" )),
      sName: "proves a statement",
      nFirstLine: 2, nLastLine: 2, sUnitId: "ut-1234ab",
      sTestKind: "unit",
      vaStmt: [{ sId: "s-bbbbbb" }],
      vaStmtLinked: [{ sId: "s-bbbbbb" }],
      vaStmtGuard: [{ sId: "s-cccccc" }]
    }, {
      sKind: "test", nLine: 2,
      nStart: sTestText.indexOf( "it(", sTestText.indexOf( "it(" ) + 1 ),
      nEnd: sTestText.indexOf( "\n", sTestText.indexOf(
        "it(", sTestText.indexOf( "it(" ) + 1 )),
      sName: "also proves the statement",
      nFirstLine: 3, nLastLine: 3, sUnitId: "it-5678ef",
      sTestKind: "integration",
      vaStmt: [{ sId: "s-bbbbbb" }],
      vaStmtLinked: [{ sId: "s-bbbbbb" }], vaStmtGuard: []
    }, {
      sKind: "test", nLine: 4, nStart: sTestText.lastIndexOf( "it(" ),
      nEnd: sTestText.length - 1, sName: "guards a statement",
      nFirstLine: 5, nLastLine: 5, sUnitId: "it-89abcd",
      sTestKind: "integration",
      vaStmt: [], vaStmtLinked: [], vaStmtGuard: [{ sId: "s-cccccc" }]
    }],
    vaLink: [{ sReason: null, sId: "s-bbbbbb", nLine: 1,
      nSourceStartLine: 2, nSourceEndLine: 4,
      sText: "// @proves s-bbbbbb@0000000" }],
    vaGuard: [{ sReason: null, sId: "s-cccccc", nLine: 4,
      nSourceStartLine: 5, nSourceEndLine: 6,
      sText: "// @guards s-cccccc@0000000" }]
  };
  const aCode = {
    sPath: "src/tree.js",
    sText: "// @implements s-bbbbbb@0000000\n"
      + "// @tested-by #ut-1234ab\n"
      + "// @follows g-ffffff@" + require( "crypto" )
        .createHash( "sha1" ).update( sGuidance ).digest( "hex" ).slice( 0, 7 )
      + "\nfunction tree() {}\n"
  };
  return {
    vaMarker: [ aMotive, aSpec, aDerived, aIsolated, aGuidance ],
    vaSpecParsed: [
      { sPath: "intent/tree.md", sText: sIntent, vaMarker: [ aMotive, aDefinition ] },
      { sPath: "specs/tree.md", sText: sSpec, vaMarker: [ aSpec, aDerived, aIsolated ] },
      { sPath: "guidance/tree.md", sText: sGuidanceText, vaMarker: [ aGuidance ] }
    ],
    aRootRefs: {
      vaList: [
        { aMarker: aSpec, sReason: null, vaRef: [{ aTarget: aMotive, sReason: null }] },
        { aMarker: aDerived, sReason: null, vaRef: [{ aTarget: aSpec, sReason: null }] }
      ],
      vaInclusion: [{
        aMarker: aDerived, aTarget: aSpec, sReason: null
      }]
    },
    vaTestParsed: [ aTest ],
    vaCode: [ aCode ],
    aLines: {
      vaImplements: [{ sId: "s-bbbbbb", sPath: "src/tree.js", nLine: 1,
        nSourceStartLine: 1, nSourceEndLine: 4, bFileWide: true,
        sText: "// @implements s-bbbbbb@0000000", sReason: null }],
      vaFollows: [{ sId: "g-ffffff", sPath: "src/tree.js", nLine: 3,
        sText: "// @follows g-ffffff@" + require( "crypto" )
          .createHash( "sha1" ).update( sGuidance ).digest( "hex" ).slice( 0, 7 ),
        sReason: null }],
      vaTestedBy: [{
        sPath: "src/tree.js", sTarget: "#ut-1234ab",
        sTestPath: "test/tree.test.js", sTestUnitId: "ut-1234ab",
        sTestKind: "unit",
        bLegacyTestFile: false, nLine: 1,
        nSourceStartLine: 1, nSourceEndLine: 3, bFileWide: true,
        sText: "// @tested-by test/tree.test.js", sReason: null
      }]
    }
  };
};

module.exports = { sDirRepo, faMarker, fModel };
