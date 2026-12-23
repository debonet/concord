"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzRetrieve } = require( "../scripts/tag-retrieval.js" );

const faProject = () => {
  const sTmp = path.join( require("path").resolve(__dirname, "../../../test"), "../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-get-find-" ));
  fs.mkdirSync( path.join( sRoot, ".git" ));
  fs.mkdirSync( path.join( sRoot, "specs" ));
  fs.mkdirSync( path.join( sRoot, "src" ));
  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{}\n" );
  const sPathSpec = path.join( sRoot, "specs", "one.md" );
  const sPathSidecar = sPathSpec + ".concord";
  const sPathCode = path.join( sRoot, "src", "one.js" );
  fs.writeFileSync(
    sPathSpec,
    "first marker content\nsecond line\nmotive text\nguidance text\n"
    + "pointer text\ndefinition text\ninteractive check text\n"
  );
  fs.writeFileSync( sPathCode, "const value = 1;\n" );
  fs.writeFileSync( sPathSidecar, "--- a/specs/one.md\n+++ b/specs/one.md\n" );
  let cModel = 0;
  const fFile = ( sPath, sRel ) => {
    const aStat = fs.statSync( sPath, { bigint: true });
    return {
      sPath: sRel,
      ...( fs.existsSync( sPath + ".concord" )
        ? { sPathSidecar: sRel + ".concord" } : {}),
      nSize: aStat.size.toString(),
      sMtimeNs: aStat.mtimeNs.toString()
    };
  };
  const faModel = () => {
    cModel++;
    const aSpec = fs.existsSync( sPathSpec )
      ? fFile( sPathSpec, "specs/one.md" ) : null;
    const aCode = fFile( sPathCode, "src/one.js" );
    const aReader = {
      sDirRoot: sRoot,
      aConfig: {
        dirs_specs: [ "specs" ], dirs_intents: [], dirs_guidance: [],
        vsDirRead: [ "src" ], vsDirTest: [], vaSuite: []
      },
      fvaSpec: () => aSpec === null ? [] : [ aSpec ],
      fvaTest: () => [],
      faFilesRead: () => ({ vaGuided: [ aCode ]}),
      fvsDirExpanded: ( vaDir ) => vaDir.map(( sDir ) => path.join( sRoot, sDir ))
    };
    return {
      sProblem: null, reader: aReader,
      aModel: { vaMarker: fs.existsSync( sPathSpec ) ? [
        [ "s", "s-abc123", 1, "first marker content\nsecond line" ],
        [ "m", "m-def456", 3, "motive text" ],
        [ "g", "g-ghi789", 4, "guidance text" ],
        [ "p", "p-jkl012", 5, "pointer text" ],
        [ "d", "d-mno345", 6, "definition text" ],
        [ "i", "i-pqr678", 7, "interactive check text" ]
      ].map(([ sType, sId, nLine, sTextRaw ]) => ({
        sType, sId, sPath: "specs/one.md", nLine, sTextRaw,
        bMalformed: false
      })) : [] }
    };
  };
  const fTree = () => ({ vaNode: [
    { sType: "impl", sKey: "#im-12345678", sPath: "src/one.js",
      nLine: 1, nEndLine: 1, sText: "const value = 1;" },
    { sType: "tu", sKey: "ut-123abc", sPath: "test/one.test.js",
      nLine: 1, nEndLine: 1, sText: "test unit source" },
    { sType: "tu", sKey: "it-456def", sPath: "test/integration.test.js",
      nLine: 3, nEndLine: 5, sText: "integration test source" },
    { sType: "tu", sKey: "t-789ghi", sPath: "test/legacy.test.js",
      nLine: 7, nEndLine: 9, sText: "legacy test source" }
  ]});
  return { sRoot, sPathSpec, sPathSidecar, faModel, fTree,
    fnModelCount: () => cModel };
};

const fRun = ( sCommand, vsTag, aProject ) => {
  let sOut = "", sErr = "";
  const cExit = fzRetrieve(
    sCommand, vsTag, aProject.sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { faContextModel: aProject.faModel, faTreeData: aProject.fTree }
  );
  return { cExit, sOut, sErr };
};

// @proves s-j0dluj
// @proves s-esg32h
// @proves s-iprfr8
// @proves s-93ho05
// @proves s-682lab
// @proves s-vgzlxu
// @proves s-20r89c
// @proves s-ca0ee9
/* {#it-ndz32w} */ test( "get and find retrieve batches of marker and source-region tags", () => {
  const aProject = faProject();
  const aGet = fRun( "get", [ "s-abc123", "m-def456", "g-ghi789",
    "p-jkl012", "d-mno345", "i-pqr678", "#im-12345678", "ut-123abc",
    "#it-456def" ], aProject );
  assert.strictEqual( aGet.cExit, 0 );
  assert.match( aGet.sOut, /#s-abc123\nfirst marker content/ );
  assert.match( aGet.sOut, /#m-def456\nmotive text/ );
  assert.match( aGet.sOut, /#g-ghi789\nguidance text/ );
  assert.match( aGet.sOut, /#p-jkl012\npointer text/ );
  assert.match( aGet.sOut, /#d-mno345\ndefinition text/ );
  assert.match( aGet.sOut, /#i-pqr678\ninteractive check text/ );
  assert.match( aGet.sOut, /#im-12345678\nconst value = 1;/ );
  assert.match( aGet.sOut, /#ut-123abc\ntest unit source/ );
  assert.match( aGet.sOut, /#it-456def\nintegration test source/ );
  const aFind = fRun( "find", [ "#s-abc123", "m-def456", "g-ghi789",
    "p-jkl012", "d-mno345", "i-pqr678", "im-12345678", "ut-123abc",
    "it-456def" ], aProject );
  assert.strictEqual( aFind.cExit, 0 );
  assert.match( aFind.sOut, /#s-abc123 specs\/one.md:L1-L2/ );
  assert.match( aFind.sOut, /#m-def456 specs\/one.md:L3-L3/ );
  assert.match( aFind.sOut, /#g-ghi789 specs\/one.md:L4-L4/ );
  assert.match( aFind.sOut, /#p-jkl012 specs\/one.md:L5-L5/ );
  assert.match( aFind.sOut, /#d-mno345 specs\/one.md:L6-L6/ );
  assert.match( aFind.sOut, /#i-pqr678 specs\/one.md:L7-L7/ );
  assert.match( aFind.sOut, /#im-12345678 src\/one.js:L1-L1/ );
  assert.match( aFind.sOut, /#ut-123abc test\/one\.test\.js:L1-L1/ );
  assert.match( aFind.sOut, /#it-456def test\/integration\.test\.js:L3-L5/ );
});
