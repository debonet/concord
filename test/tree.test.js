"use strict";


const assert = require( "assert" );
const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );
const { faTreeData, fsTreePage, fzTree } = require( "../scripts/tree.js" );
const { faModuleReport, faReadModuleReport, faRecommendations } = require(
  "../scripts/modularization.js"
);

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
  const sGuidanceText = `* {#g-ffffff <m-aaaaaa,<s-bbbbbb@0000000 for=fixer} ${sGuidance}\n`;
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
      + "// @tested-by test/tree.test.js\n"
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

const fTempRoot = () => fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "concord-tree-" )
);

const faNamesFor = ( aModel, sName = "Concord Tree" ) => Object.fromEntries(
  faTreeData( aModel ).vaModule.map(( aModule ) => [ aModule.id, sName ])
);

/* {#it-e0bjdi} */ test( "tree implementation node identity survives a path and range change", () => {
  const aModel = fModel();
  aModel.aLines.vaImplements[ 0 ].sImplementationId = "89abcdef";
  aModel.vaCode[ 0 ].sText = "// @implements s-bbbbbb@0000000\n"
    + "// #im-89abcdef\nfunction tree() {}\n";
  aModel.aLines.vaImplementationGroup = [{
    sPath: "src/tree.js", sId: "89abcdef", nLastLine: 1,
    aMarker: { nLine: 2 }
  }];
  const aBefore = faTreeData( aModel ).vaNode.find(( aNode ) => (
    aNode.sType === "impl"
  ));
  assert.strictEqual( aBefore.id, "impl:#im-89abcdef" );
  assert.strictEqual( aBefore.sLabel, "#im-89abcdef" );
  assert.ok( faTreeData( aModel ).vaSource.find(( aSource ) => (
    aSource.sPath === "src/tree.js"
  )).vaTag.some(( aTag ) => (
    aTag.sToken === "#im-89abcdef"
      && aTag.sNodeId === "impl:#im-89abcdef"
  )));

  aModel.vaCode[ 0 ].sPath = "src/moved.js";
  aModel.aLines.vaImplements[ 0 ].sPath = "src/moved.js";
  aModel.aLines.vaImplements[ 0 ].nSourceStartLine = 20;
  aModel.aLines.vaImplements[ 0 ].nSourceEndLine = 25;
  const aAfter = faTreeData( aModel ).vaNode.find(( aNode ) => (
    aNode.sType === "impl"
  ));
  assert.strictEqual( aAfter.id, aBefore.id );
});

// @proves s-e4hinp
// @proves s-nkhd6o
/* {#it-u95llp} */ test( "the executable forwards help and argument errors to the shell", () => {
  const sBin = path.join( sDirRepo, "bin", "tree" );
  const aHelp = spawnSync( process.execPath, [ sBin, "--help" ], {
    cwd: sDirRepo, encoding: "utf8"
  });
  assert.strictEqual( aHelp.status, 0 );
  assert.match( aHelp.stdout, /usage: concord tree/ );
  const aBad = spawnSync( process.execPath, [ sBin, "--invalid" ], {
    cwd: sDirRepo, encoding: "utf8"
  });
  assert.strictEqual( aBad.status, 2 );
  assert.match( aBad.stderr, /usage: concord tree/ );
});

// @proves s-x5ol0d
// @proves s-v76hlt
// @proves s-66q4xz
// @proves s-rhxy5e
// @proves s-3xlcr2
// @proves s-v76hlt
// @proves s-cvzhmv
/* {#it-6r4slb} */ test( "the graph contains all artifact types and preserves relationship direction", () => {
  const aData = faTreeData( fModel() );
  assert.deepStrictEqual(
    aData.vaNode.map(( aNode ) => aNode.id ),
    [
      "m:m-aaaaaa", "s:s-bbbbbb", "s:s-cccccc", "s:s-dddddd",
      "g:g-ffffff", "t:test/tree.test.js", "t:test/tree.test.js:L5-L5",
      "tu:it-5678ef", "tu:it-89abcd", "tu:ut-1234ab",
      "impl:#im-d2a381db", "c:src/tree.js"
    ]
  );
  assert.ok( aData.vaNode.every(( aNode ) => aNode.sType !== "proof" ));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "s:s-bbbbbb" && aEdge.sTo === "m:m-aaaaaa"
      && aEdge.sRelation === "derived from"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "s:s-cccccc" && aEdge.sTo === "s:s-bbbbbb"
      && aEdge.sRelation === "derived from"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "s:s-cccccc" && aEdge.sTo === "s:s-bbbbbb"
      && aEdge.sRelation === "includes"
  )));
  assert.ok( !aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "t:test/tree.test.js"
      && [ "proves", "guards" ].includes( aEdge.sRelation )
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "tu:ut-1234ab"
      && aEdge.sTo === "s:s-bbbbbb" && aEdge.sRelation === "proves"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "tu:it-5678ef"
      && aEdge.sTo === "s:s-bbbbbb" && aEdge.sRelation === "proves"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "t:test/tree.test.js:L5-L5"
      && aEdge.sTo === "s:s-cccccc" && aEdge.sRelation === "guards"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "impl:#im-d2a381db" && aEdge.sTo === "s:s-bbbbbb"
      && aEdge.sRelation === "implements"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "c:src/tree.js" && aEdge.sTo === "g:g-ffffff"
      && aEdge.sRelation === "follows"
  )));
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === "c:src/tree.js" && aEdge.sTo === "tu:ut-1234ab"
      && aEdge.sRelation === "tested by"
  )));
  assert.deepStrictEqual(
    aData.vaNode.find(( aNode ) => aNode.id === "s:s-dddddd").vaLocation, []
  );
  assert.deepStrictEqual(
    aData.vaNode.find(( aNode ) => aNode.id === "t:test/tree.test.js").vaUnit,
    [
      { nLine: 2, sName: "proves a statement", sUnitId: "ut-1234ab", sTestKind: "unit" },
      { nLine: 3, sName: "also proves the statement", sUnitId: "it-5678ef", sTestKind: "integration" },
      { nLine: 5, sName: "guards a statement", sUnitId: "it-89abcd", sTestKind: "integration" }
    ]
  );
  assert.match( aData.vaNode.find(( aNode ) => aNode.id === "m:m-aaaaaa").sText,
    /^> Human intent for a tree browser/ );
  assert.strictEqual(
    aData.vaNode.find(( aNode ) => aNode.id === "m:m-aaaaaa").sText,
    "> Human intent for a tree browser"
  );
  assert.doesNotMatch(
    aData.vaNode.find(( aNode ) => aNode.id === "m:m-aaaaaa").sText,
    /A definition outside the graph nodes/
  );
  assert.strictEqual(
    aData.vaNode.find(( aNode ) => aNode.id === "s:s-bbbbbb").sText,
    "* The tree browser shows linked nodes."
  );
  aData.vaNode.push({
    id: "impl:#im-extra1234", sType: "impl", sKey: "#im-extra1234",
    sPath: "src/other.js", sSourcePath: "src/other.js", sText: "",
    vaUnit: [], vaLocation: []
  });
  aData.vaEdge.push({
    sFrom: "impl:#im-extra1234", sTo: "s:s-bbbbbb",
    sRelation: "implements", vaLocation: []
  });

  const aDom = new JSDOM( fsTreePage( aData ), { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-t" ).click();
  aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ).click();
  const eProofTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent === "#ut-1234ab · Unit" );
  assert.ok( eProofTag );
  eProofTag.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#ut-1234ab · Unit" );
  const eProves = Array.from(
    aDoc.querySelectorAll( "#node-relations-list li" )
  ).find(( eItem ) => eItem.textContent.includes( "proof-of: #s-bbbbbb" ));
  assert.ok( eProves );
  assert.ok( eProves.querySelector( "a" ));
  assert.strictEqual( eProves.querySelector( "a" ).textContent, "#s-bbbbbb" );
  assert.ok( eProves.querySelector( ".relationship-targets" ));

  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  Array.from( aDoc.querySelectorAll( "#file-tree .tag-button" ))
    .find(( eTag ) => eTag.textContent === "#s-bbbbbb" ).click();
  const eImplementedBy = Array.from(
    aDoc.querySelectorAll( "#node-relations-list > li" )
  ).find(( eItem ) => eItem.querySelector( "strong" )?.textContent === "implemented-by: " );
  assert.ok( eImplementedBy );
  assert.deepStrictEqual(
    Array.from( eImplementedBy.querySelectorAll( ".relationship-targets a" ),
      ( eLink ) => eLink.textContent ).sort(),
    [ "#im-d2a381db", "#im-extra1234" ]
  );
  aDom.window.close();
});

/* {#it-sgesif} */ test( "tree data exposes direct motive supersession in both directions", () => {
  const aModel = fModel();
  const aOld = aModel.vaMarker.find(( aMarker ) => aMarker.sId === "m-aaaaaa" );
  const aNew = faMarker(
    "m", "m-gggggg", "Replacement motive", "intent/tree.md", 4
  );
  aModel.vaMarker.push( aNew );
  aModel.vaSupersession = [{
    sOld: aOld.sId, sNew: aNew.sId, aOld, aNew, nLine: 1
  }];
  const aData = faTreeData( aModel );
  const aSupersedes = aData.vaEdge.find(( aEdge ) => (
    aEdge.sFrom === "m:m-aaaaaa" && aEdge.sTo === "m:m-gggggg"
      && aEdge.sRelation === "superseded by"
  ));
  assert.ok( aSupersedes );
  assert.strictEqual( aSupersedes.vaLocation[ 0 ].sPath, aOld.sPath );
  assert.strictEqual( aSupersedes.vaLocation[ 0 ].nLine, aOld.nLine );
  assert.match( fsTreePage( aData ), /supersedes/ );
});

// @proves s-4278l4
// @proves s-x5ol0d
// @proves s-e0cgqs
// @proves s-b5yw5x
/* {#it-ybn0le} */ test( "source-region relationships use a snippet label and retain their file range", () => {
  const aModel = fModel();
  const sText = "// @implements s-bbbbbb@0000000\n"
    + "// @tested-by #ut-1234ab\n"
    + "function calculateThing() {}\n";
  aModel.vaCode.push({ sPath: "src/named.js", sText });
  aModel.aLines.vaImplements.push({
    sId: "s-bbbbbb", sPath: "src/named.js", nLine: 1,
    nSourceStartLine: 2, nSourceEndLine: 4,
    sText: "// @implements s-bbbbbb@0000000", sReason: null
  });

  const sMarkdownDirectives = "---\nname: concord-demo\n"
    + "@implements s-bbbbbb@0000000\n"
    + "@tested-by #ut-1234ab\n"
    + "description: A skill description.\n---\n";
  aModel.vaCode.push({ sPath: "skills/demo.md", sText: sMarkdownDirectives });
  aModel.aLines.vaImplements.push({
    sId: "s-bbbbbb", sPath: "skills/demo.md", nLine: 3,
    nSourceStartLine: 1, nSourceEndLine: 7, bFileWide: true,
    sText: "@implements s-bbbbbb@0000000", sReason: null,
    sImplementationId: "89abcdef"
  });
  aModel.aLines.vaTestedBy.push({
    sPath: "skills/demo.md", sTarget: "#ut-1234ab",
    sTestPath: "test/tree.test.js", sTestUnitId: "ut-1234ab",
    bLegacyTestFile: false, nLine: 4,
    nSourceStartLine: 1, nSourceEndLine: 7, bFileWide: true,
    sText: "@tested-by #ut-1234ab", sReason: null
  });
  aModel.aLines.vaTestedBy.push({
    sPath: "src/named.js", sTarget: "#ut-1234ab",
    sTestPath: "test/tree.test.js", sTestUnitId: "ut-1234ab",
    nLine: 2, nSourceStartLine: 3, nSourceEndLine: 4,
    sText: "// @tested-by #ut-1234ab",
    bFileWide: false, sReason: null
  });
  const aData = faTreeData( aModel );
  assert.ok( aData.vaSource.find(( aSource ) => (
    aSource.sPath === "skills/demo.md"
  )).vaTag.some(( aTag ) => aTag.bPseudo ), JSON.stringify(
    aData.vaSource.find(( aSource ) => aSource.sPath === "skills/demo.md" )?.vaTag
  ));
  const aRegion = aData.vaNode.find(( aNode ) => (
    aNode.sType === "impl" && aNode.sPath === "src/named.js"
  ));
  assert.ok( aRegion );
  assert.strictEqual( aRegion.sLabel, aRegion.sKey );
  assert.strictEqual( aRegion.nLine, 2 );
  assert.strictEqual( aRegion.nEndLine, 3 );
  assert.strictEqual( aRegion.sText, "function calculateThing() {}" );
  const aImplementationTag = aData.vaSource.find(( aSource ) => (
    aSource.sPath === "src/named.js"
  )).vaTag.find(( aTag ) => aTag.sNodeId === aRegion.id );
  assert.ok( aImplementationTag );
  assert.strictEqual( aImplementationTag.sSnippetText,
    "function calculateThing() {}" );
  assert.strictEqual(
    sText.slice( 0, aImplementationTag.nSnippetStart ).split( "\n" ).length,
    3
  );
  const aTestedRegion = aData.vaNode.find(( aNode ) => (
    aNode.id === "c:src/named.js:L3-L3"
  ));
  assert.ok( aTestedRegion );
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === aTestedRegion.id
      && aEdge.sTo === "tu:ut-1234ab"
      && aEdge.sRelation === "tested by"
      && aEdge.vaLocation[ 0 ].nStartLine === 3
      && aEdge.vaLocation[ 0 ].nEndLine === 3
  )));

  const aDom = new JSDOM( fsTreePage( aData ), { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-c" ).click();
  const eFile = aDoc.querySelector( '[data-file-path="src/named.js"]' );
  assert.ok( eFile );
  eFile.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "src/named.js" );
  assert.match( aDoc.querySelector( "#source-file" ).textContent,
    /function calculateThing\(\)/ );
  const eCodeSource = aDoc.querySelector( "#source-file" );
  assert.ok( Array.from( eCodeSource.querySelectorAll( ".source-tag" ) )
    .some(( eTag ) => eTag.textContent.startsWith( "// #im-" )));
  assert.ok( eCodeSource.textContent.indexOf( "// @tested-by" )
    < eCodeSource.textContent.indexOf( "// #im-" ));
  aDoc.querySelector( '[data-file-path="skills/demo.md"]' ).click();
  const vaMarkdownTagLine = aDoc.querySelectorAll(
    "#source-file.markdown-snippet > .markdown-tag-line"
  );
  assert.strictEqual( vaMarkdownTagLine.length, 3,
    JSON.stringify( aData.vaSource.find(( aSource ) => (
      aSource.sPath === "skills/demo.md"
    )).vaTag.map(( aTag ) => ({ sToken: aTag.sToken, nStart: aTag.nStart,
      bVirtual: aTag.bVirtual, bPseudo: aTag.bPseudo, sNodeId: aTag.sNodeId }))
    ) + "\n" + aDoc.querySelector( "#source-file" ).innerHTML );
  const vaTagLineText = Array.from(
    vaMarkdownTagLine, ( eLine ) => eLine.textContent
  );
  assert.deepStrictEqual( vaTagLineText, [
    "@implements s-bbbbbb", "@tested-by #ut-1234ab", "#im-" +
      aData.vaNode.find(( aNode ) => aNode.sType === "impl"
        && aNode.sPath === "skills/demo.md" ).sKey.slice( 4 )
  ]);
  assert.strictEqual( new Set( vaMarkdownTagLine ).size, 3 );
  aDoc.querySelector( "#tab-t" ).click();
  aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ).click();
  assert.ok( Array.from( aDoc.querySelectorAll(
    "#source-file a.source-reference-tag"
  )).some(( eTag ) => eTag.textContent === "#ut-1234ab" ));
  aDom.window.close();
});

// @proves s-paybrj
// @proves s-1uk931
/* {#it-p35gr6} */ test( "full-file artifact references link to their graph nodes with or without #", () => {
  const aDom = new JSDOM(
    fsTreePage( faTreeData( fModel())), { runScripts: "dangerously" }
  );
  const aDoc = aDom.window.document;
  const fCheckReference = ( sTab, sPath, sNodeId, sToken ) => {
    aDoc.querySelector( "#tab-" + sTab ).click();
    aDoc.querySelector( '[data-file-path="' + sPath + '"]' ).click();
    const eLink = Array.from(
      aDoc.querySelectorAll( "#source-file a.source-reference-tag" )
    ).find(( eEntry ) => (
      eEntry.dataset.nodeId === sNodeId && eEntry.textContent === sToken
    ));
    assert.ok( eLink, sPath + " should link " + sToken + " to " + sNodeId );
    eLink.click();
    assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
      "#" + sNodeId.split( ":" )[ 1 ] );
  };
  fCheckReference( "g", "guidance/tree.md", "m:m-aaaaaa", "m-aaaaaa" );
  fCheckReference( "t", "test/tree.test.js", "s:s-bbbbbb",
    "s-bbbbbb" );
  fCheckReference( "c", "src/tree.js", "s:s-bbbbbb",
    "s-bbbbbb" );
  fCheckReference( "g", "guidance/tree.md", "s:s-bbbbbb",
    "s-bbbbbb" );
  aDom.window.close();
});

/* {#it-ydf76t} */ test( "sidecar source regions retain mapped target line numbers", () => {
  const aModel = fModel();
  const sVirtual = [
    "// @implements s-bbbbbb@0000000",
    "// @tested-by #ut-1234ab",
    "virtual line one",
    "virtual line two",
    ""
  ].join( "\n" );
  const sTarget = '"first"\n"second"\n"third"\n';
  aModel.vaCode.push({
    sPath: "assets/data.json", sText: sVirtual, sTextTarget: sTarget,
    bSide: true, vnLineMap: [ null, null, 2, 3 ]
  });
  aModel.aLines.vaImplements.push({
    sId: "s-bbbbbb", sPath: "assets/data.json", nLine: 1,
    nSourceStartLine: 1, nSourceEndLine: 5, bFileWide: false,
    sText: "// @implements s-bbbbbb@0000000", sReason: null
  });
  aModel.aLines.vaTestedBy.push({
    sPath: "assets/data.json", sTarget: "#ut-1234ab",
    sTestPath: "test/tree.test.js", sTestUnitId: "ut-1234ab", nLine: 2,
    nSourceStartLine: 1, nSourceEndLine: 5, bFileWide: false,
    sText: "// @tested-by #ut-1234ab", sReason: null
  });
  const aData = faTreeData( aModel );
  const aImplementation = aData.vaNode.find(( aNode ) => (
    aNode.sType === "impl" && aNode.sPath === "assets/data.json"
  ));
  assert.ok( aImplementation );
  assert.strictEqual( aImplementation.nLine, 2 );
  assert.strictEqual( aImplementation.nEndLine, 3 );
  const aCodeRegion = aData.vaNode.find(( aNode ) => (
    aNode.id === "c:assets/data.json:L2-L3"
  ));
  assert.ok( aCodeRegion );
  assert.ok( aData.vaEdge.some(( aEdge ) => (
    aEdge.sFrom === aCodeRegion.id
      && aEdge.sTo === "tu:ut-1234ab"
      && aEdge.sRelation === "tested by"
      && aEdge.vaLocation[ 0 ].nStartLine === 2
      && aEdge.vaLocation[ 0 ].nEndLine === 3
  )));
});

// @proves s-e4hinp
// @proves s-bsz0yt
/* {#it-hun7yr} */ test( "the command writes its default or selected output and creates parent directories", () => {
  const sRoot = fTempRoot();
  const aModel = fModel();
  const aDeps = {
    faTreeModel: () => ({ sProblem: null, aModel }),
    faReadModuleNames: () => ({ sProblem: null, aNames: faNamesFor( aModel ) })
  };
  let sOut = "";
  let sErr = "";
  assert.strictEqual( fzTree(
    [], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
  ), 0, sErr );
  assert.strictEqual( sOut, "tmp/concord-tree.html\n" );
  assert.match(
    fs.readFileSync( path.join( sRoot, "tmp/concord-tree.html" ), "utf8" ),
    /Concord graph browser/
  );
  const sSelected = "reports/nested/tree.html";
  sOut = "";
  assert.strictEqual( fzTree(
    [ "--output", sSelected ], sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
  ), 0, sErr );
  assert.strictEqual( sOut, sSelected + "\n" );
  assert.ok( fs.statSync( path.join( sRoot, sSelected )).isFile());
});

// @proves s-jgwtzn
// @proves s-pan26u
// @proves s-f3680t
/* {#it-r8cx4m} */ test( "the tree uses only a report with a matching module graph fingerprint", () => {
  const sRoot = fTempRoot();
  const aModel = fModel();
  const aReport = faModuleReport( aModel, faRecommendations( aModel ));
  const fRun = ( aSaved ) => {
    const sPath = "tmp/preview.html";
    const nExit = fzTree(
      [ "--output", sPath ], sRoot, () => {}, () => {}, {
        faTreeModel: () => ({ sProblem: null, aModel }),
        faReadModuleNames: () => ({
          sProblem: null, aNames: faNamesFor( aModel )
        }),
        faReadModuleReport: () => aSaved
      }
    );
    assert.strictEqual( nExit, 0 );
    return fs.readFileSync( path.join( sRoot, sPath ), "utf8" );
  };
  const sCurrent = fRun({ sProblem: null, aReport });
  assert.match( sCurrent, /id="tab-suggested"/ );
  const sStale = fRun({
    sProblem: null, aReport: { ...aReport, graph_fingerprint: "stale" }
  });
  assert.doesNotMatch( sStale, /id="tab-suggested"/ );
  assert.match( sStale, /report is out of date/ );
});

// @proves s-a3a9d6
/* {#it-eesqkv} */ test( "the tree refuses to write when module names are unreadable", () => {
  const sRoot = fTempRoot();
  const sPath = "tmp/preview.html";
  const sNamesPath = path.join( sRoot, ".concord/module-names.json" );
  fs.mkdirSync( path.dirname( sNamesPath ), { recursive: true });
  fs.writeFileSync( sNamesPath, JSON.stringify({ version: 99, names: {} }));
  let sErr = "";
  const nExit = fzTree(
    [ "--output", sPath ], sRoot, () => {}, ( sText ) => { sErr += sText; }, {
      faTreeModel: () => ({ sProblem: null, aModel: fModel() })
    }
  );
  assert.strictEqual( nExit, 2 );
  assert.match( sErr, /module-name store could not be verified/ );
  assert.match( sErr, /invalid module names file/ );
  assert.match( sErr, /concord modularize --name module-/ );
  assert.strictEqual( fs.existsSync( path.join( sRoot, sPath )), false );
});

// @proves s-kgnw53
// @proves s-bsz0yt
// @proves s-pan26u
// @proves s-f3680t
/* {#it-mcswrt} */ test( "the tree reports unreadable names and omits missing, invalid, or stale reports", () => {
  const sRoot = fTempRoot();
  const sPath = "reports/nested/preview.html";
  const aModel = fModel();
  aModel.aLines.vaImplements = [];
  const sProblem = ".concord/module-names.json: unreadable";
  const fRun = ( aDeps = {}) => {
    let sOut = "";
    let sErr = "";
    const nExit = fzTree(
      [ "--output", sPath ], sRoot,
      ( sText ) => { sOut += sText; },
      ( sText ) => { sErr += sText; },
      {
        faTreeModel: () => ({ sProblem: null, aModel }),
        faReadModuleNames: () => ({ sProblem: null, aNames: {} }),
        ...aDeps
      }
    );
    assert.strictEqual( nExit, 0, sErr );
    assert.strictEqual( sOut, sPath + "\n" );
    const sHtml = fs.readFileSync( path.join( sRoot, sPath ), "utf8" );
    assert.match( sHtml, /Concord graph browser/ );
    return sHtml;
  };

  fs.mkdirSync( path.join( sRoot, path.dirname( sPath )), { recursive: true });
  fs.writeFileSync( path.join( sRoot, sPath ), "old page\n" );
  const sNamesError = fRun({
    faReadModuleNames: () => ({ sProblem, aNames: {} })
  });
  assert.match( sNamesError, /Module names could not be read/ );
  assert.match( sNamesError, /module-names\.json: unreadable/ );
  assert.doesNotMatch( sNamesError, /id="tab-suggested"/ );

  const sReportPath = path.join( sRoot, ".concord/modularization-report.json" );
  fs.mkdirSync( path.dirname( sReportPath ), { recursive: true });
  const aReport = faModuleReport( aModel, faRecommendations( aModel ));
  fs.writeFileSync( sReportPath, JSON.stringify( aReport ));
  assert.strictEqual( faReadModuleReport( sRoot ).sProblem, null );
  assert.match( fRun(), /id="tab-suggested"/ );

  fs.rmSync( sReportPath );
  const sMissing = fRun();
  assert.doesNotMatch( sMissing, /id="tab-suggested"/ );
  assert.match( sMissing, /Run concord modularize to create a Suggested changes report/ );

  fs.writeFileSync( sReportPath, "{ invalid json" );
  const sMalformed = fRun();
  assert.doesNotMatch( sMalformed, /id="tab-suggested"/ );
  assert.match( sMalformed, /Suggested changes report is invalid/ );

  const aWrongSchema = { ...aReport, schema_version: 1 };
  fs.writeFileSync( sReportPath, JSON.stringify( aWrongSchema ));
  const sInvalid = fRun();
  assert.doesNotMatch( sInvalid, /id="tab-suggested"/ );
  assert.match( sInvalid, /Suggested changes report is invalid/ );

  fs.writeFileSync( sReportPath, JSON.stringify({
    ...aReport, graph_fingerprint: "stale"
  }));
  const sStale = fRun();
  assert.doesNotMatch( sStale, /id="tab-suggested"/ );
  assert.match( sStale, /report is out of date/ );
});

// @proves s-wlm9lb
// @proves s-ss3jyn
// @proves s-nkhd6o
/* {#it-q1b8u0} */ test( "the command reports invalid arguments, project errors, and output failures", () => {
  let sErr = "";
  let sOut = "";
  const vaWrite = [];
  const aModel = fModel();
  let cExit = fzTree(
    [ "--output", "nested/tree.html" ], ".",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faTreeModel: () => ({ sProblem: null, aModel }),
      faReadModuleNames: () => ({
        sProblem: null, aNames: faNamesFor( aModel )
      }),
      fs: {
        mkdirSync: ( sPath, aOptions ) => vaWrite.push([ sPath, aOptions ]),
        writeFileSync: ( ...vaArgs ) => vaWrite.push( vaArgs )
      }
    }
  );
  assert.strictEqual( cExit, 0 );
  assert.strictEqual( sOut, "nested/tree.html\n" );
  assert.strictEqual( sErr, "" );
  assert.strictEqual( vaWrite[ 1 ][ 0 ], path.resolve( "nested/tree.html" ));
  assert.strictEqual( vaWrite[ 1 ][ 2 ], "utf8" );
  assert.match( vaWrite[ 1 ][ 1 ], /Concord graph browser/ );

  sErr = "";
  cExit = fzTree(
    [ "--other" ], ".", () => {}, ( s ) => { sErr += s; }
  );
  assert.strictEqual( cExit, 2 );
  assert.match( sErr, /usage: concord tree/ );
  sErr = "";
  cExit = fzTree(
    [], ".", () => {}, ( s ) => { sErr += s; },
    { faTreeModel: () => ({ sProblem: "missing concord.json" }) }
  );
  assert.strictEqual( cExit, 2 );
  assert.match( sErr, /missing concord\.json/ );
  sErr = "";
  cExit = fzTree(
    [], ".", () => {}, ( s ) => { sErr += s; },
    { faTreeModel: () => { throw new Error( "fixture map read failed" ); } }
  );
  assert.strictEqual( cExit, 2 );
  assert.match( sErr, /tree: unable to read the project Concord map: fixture map read failed/ );
  sErr = "";
  cExit = fzTree(
    [], ".", () => {}, ( s ) => { sErr += s; },
    {
      faTreeModel: () => ({ sProblem: null, aModel }),
      faReadModuleNames: () => ({
        sProblem: null, aNames: faNamesFor( aModel )
      }),
      fs: { mkdirSync: () => { throw new Error( "disk full" ); } }
    }
  );
  assert.strictEqual( cExit, 1 );
  assert.match( sErr, /disk full/ );
});

// @proves s-18beuw
// @proves s-fnp72m
// @proves s-21fca6
// @proves s-idz0d3
// @proves s-0jh0fh
// @proves s-h4734p
// @proves s-9o22fp
// @proves s-l54zgw
// @proves s-5nelav
// @proves s-1xji25
// @proves s-po5x3x
// @proves s-p7cquo
// @proves s-n2fi4h
// @proves s-vg8mup
// @proves s-fjsmy1
// @proves s-492yro
// @proves s-wtqhwy
// @proves s-fjnkuo
// @proves s-znpy76
/* {#it-c0utsm} */ test( "collapsed context ancestors display their graph key, not snippet text", () => {
  const aData = faTreeData( fModel());
  const aCode = {
    id: "c:src/hidden.js:L4-L5", sType: "c",
    sKey: "src/hidden.js:L4-L5", sPath: "src/hidden.js",
    sSourcePath: "src/hidden.js", sText: "const privateSnippet = true;",
    sLabel: "const privateSnippet = true;", vaUnit: [], vaLocation: []
  };
  aData.vaNode.push( aCode );
  aData.vaEdge.push({
    sFrom: aCode.id, sTo: "s:s-bbbbbb", sRelation: "implements", vaLocation: []
  });
  const aTest = aData.vaNode.find(( aNode ) => aNode.sType === "t" );
  const aSource = aData.vaSource.find(( aFile ) => (
    aFile.sPath === "test/tree.test.js"
  ));
  const aTag = aSource.vaTag.find(( aEntry ) => !aEntry.bPseudo );
  aTag.sNodeId = aTest.id;
  const aDom = new JSDOM( fsTreePage( aData ), { runScripts: "dangerously" });
  const aState = {
    sPath: aSource.sPath,
    sTagKey: aSource.sPath + "#" + aTag.nStart,
    sNodeId: aTest.id,
    sTab: "t",
    vaBreadcrumb: [ "m:m-aaaaaa", "s:s-bbbbbb", aCode.id, aTest.id ]
  };
  aDom.window.history.replaceState(
    aState, "", "#tag=" + encodeURIComponent( aState.sTagKey )
  );
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: aState
  }));
  const eCollapsed = aDom.window.document.querySelector( ".context-collapsed" );
  assert.strictEqual(
    eCollapsed.textContent, "Implementation file · src/hidden.js:L4-L5"
  );
  assert.doesNotMatch( eCollapsed.textContent, /privateSnippet/ );
  aDom.window.close();
});

// @proves s-i9jl91
// @proves s-zfoabw
// @proves s-u5vc2t
// @proves s-f6hd06
// @proves s-4x7kpx
/* {#it-qy1vbg} */ test( "tested-by navigation keeps its graph path and opens the test tab", () => {
  const aDom = new JSDOM(
    fsTreePage( faTreeData( fModel())), { runScripts: "dangerously" }
  );
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-m" ).click();
  aDoc.querySelector( '[data-file-path="intent/tree.md"]' ).click();
  aDoc.querySelector( '#file-tree .tag-button' ).click();
  const fClickRelation = ( sTarget ) => {
    const vaTarget = Array.from(
      aDoc.querySelectorAll( '#node-relations-list a[href^="#node="]' )
    );
    const eTarget = vaTarget.find(( eLink ) => eLink.textContent === sTarget )
      || ( sTarget.startsWith( "#ut-" ) || sTarget.startsWith( "#it-" )
        ? vaTarget.find(( eLink ) => eLink.textContent.startsWith( sTarget ))
        : null );
    assert.ok( eTarget, "missing relationship to " + sTarget );
    eTarget.click();
  };
  fClickRelation( "#s-bbbbbb" );
  fClickRelation( "#im-d2a381db" );
  assert.ok( aDoc.querySelectorAll( ".context-heading a" ).length >= 2 );
  assert.ok( aDoc.querySelectorAll( ".context-locations a" ).length >= 4 );
  const aCodeHistory = aDom.window.history.state;
  fClickRelation( "#ut-1234ab" );

  assert.ok( aDoc.querySelector( "#source-title" ).textContent.startsWith(
    "#ut-1234ab"
  ));
  assert.match( aDoc.querySelector( "#source-file" ).textContent,
    /proves a statement/ );
  const eTestFile = aDoc.querySelector( "#source-location a" );
  assert.strictEqual( eTestFile.textContent, "test/tree.test.js" );
  const vaBreadcrumb = Array.from( aDom.window.history.state.vaBreadcrumb );
  assert.deepStrictEqual( vaBreadcrumb, [
    "m:m-aaaaaa", "s:s-bbbbbb", "impl:#im-d2a381db", "tu:ut-1234ab"
  ]);
  eTestFile.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "test/tree.test.js" );
  assert.strictEqual( aDoc.querySelector( "#tab-t" ).getAttribute( "aria-selected" ),
    "true" );
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="test/tree.test.js"]' )
      .getAttribute( "aria-expanded" ), "true"
  );
  assert.ok( Array.from(
    aDoc.querySelectorAll( "#source-file .source-tag" )
  ).some(( eTag ) => eTag.textContent.includes( "@proves" )));
  assert.ok( aDoc.querySelector( "#context-path" ).textContent.includes(
    "Human intent for a tree browser"
  ));
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: aCodeHistory
  }));
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#im-d2a381db" );
  assert.deepStrictEqual(
    Array.from( aCodeHistory.vaBreadcrumb ),
    [ "m:m-aaaaaa", "s:s-bbbbbb", "impl:#im-d2a381db" ]
  );
  assert.ok( aDoc.querySelector( "#breadcrumbs" ).textContent.includes(
    "m-aaaaaa"
  ));
  aDom.window.close();

  const aSpecDom = new JSDOM(
    fsTreePage( faTreeData( fModel())), { runScripts: "dangerously" }
  );
  const aSpecDoc = aSpecDom.window.document;
  aSpecDoc.querySelector( "#tab-s" ).click();
  aSpecDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  const eSpecTag = Array.from(
    aSpecDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent === "#s-bbbbbb" );
  assert.ok( eSpecTag );
  eSpecTag.click();
  const eImplementedBy = Array.from(
    aSpecDoc.querySelectorAll( "#node-relations-list a" )
  ).find(( eLink ) => eLink.textContent === "#im-d2a381db" );
  assert.ok( eImplementedBy );
  eImplementedBy.click();
  assert.strictEqual( aSpecDoc.querySelector( "#source-title" ).textContent,
    "#im-d2a381db" );
  assert.ok( aSpecDoc.querySelector( "#context-path" ).textContent.includes(
    "The tree browser shows linked nodes."
  ));
  aSpecDom.window.close();
});

// @proves s-bmmmrm
// @proves s-fnp72m
// @proves s-1xji25
// @proves s-0scbtx
// @proves s-4ke08t
/* {#it-ohe6qc} */ test( "the file browser groups files by tab and expands navigable tag trees", () => {
  const sEvil = "</script><img id=\"injected\" src=\"x\" onerror=\"window.pwned=true\"> $'";
  const sHtml = fsTreePage( faTreeData( fModel( sEvil )));
  assert.doesNotMatch( sHtml, /<script\s+src=/i );
  assert.doesNotMatch( sHtml, /<link[^>]+href=["']https?:/i );
  assert.ok( sHtml.includes( "\\u003c/script" ));
  const aDom = new JSDOM( sHtml, { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  assert.strictEqual( aDoc.querySelector( "#source-empty" ).hidden, false );
  assert.strictEqual( aDoc.querySelector( "#open-source" ), null );
  assert.deepStrictEqual(
    Array.from( aDoc.querySelectorAll( "#file-tabs [role=tab]" ),
      ( eTab ) => eTab.textContent ),
    [ "Modules", "Motives", "Specs", "Guidance", "Tests", "Code" ]
  );
  aDoc.querySelector( "#tab-m" ).click();
  assert.deepStrictEqual(
    Array.from( aDoc.querySelectorAll( "#file-tree [data-file-path]" ),
      ( eFile ) => eFile.dataset.filePath ),
    [ "intent/tree.md" ]
  );
  assert.strictEqual( aDoc.querySelectorAll( "#file-tree .tag-button" ).length, 0 );
  const eMotiveTab = aDoc.querySelector( "#tab-m" );
  eMotiveTab.focus();
  eMotiveTab.dispatchEvent( new aDom.window.KeyboardEvent( "keydown", {
    key: "ArrowRight", bubbles: true
  }));
  assert.strictEqual( aDoc.querySelector( "#tab-s" ).getAttribute( "aria-selected" ),
    "true" );
  assert.ok( aDoc.querySelector( '[data-file-path="specs/tree.md"]' ));
  eMotiveTab.click();
  assert.strictEqual( aDoc.querySelector( "#injected" ), null );
  assert.notStrictEqual( aDom.window.pwned, true );
  const eLeftPane = aDoc.querySelector( "#left-pane" );
  eLeftPane.scrollTop = 43;
  const eMotiveFile = aDoc.querySelector( '[data-file-path="intent/tree.md"]' );
  eMotiveFile.focus();
  eMotiveFile.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "intent/tree.md" );
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="intent/tree.md"]' )
      .getAttribute( "aria-expanded" ),
    "true"
  );
  aDoc.querySelector( '[data-file-path="intent/tree.md"]' ).click();
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="intent/tree.md"]' )
      .getAttribute( "aria-expanded" ),
    "true"
  );
  assert.strictEqual( aDoc.querySelector( "#source-file" ).hidden, false );
  assert.strictEqual( eLeftPane.scrollTop, 43 );
  const eMotiveTag = aDoc.querySelector( "#file-tree .tag-button" );
  assert.ok( eMotiveTag );
  assert.strictEqual( eMotiveTag.textContent, "#m-aaaaaa" );
  assert.doesNotMatch( eMotiveTag.textContent, /[{}]/ );
  assert.strictEqual( aDoc.querySelectorAll( "#source-file .source-tag" ).length,
    aDoc.querySelectorAll( "#file-tree .tag-button" ).length );
  assert.strictEqual( eMotiveTag.title, "> " + sEvil );
  assert.strictEqual( eMotiveTag.textContent, "#m-aaaaaa" );
  assert.strictEqual( eMotiveTag.parentElement.querySelector( ".tag-preview" ), null );
  assert.strictEqual( aDoc.querySelector( "#file-tree .tag-preview" ), null );
  eMotiveTag.focus();
  assert.strictEqual( aDoc.querySelector( "#file-tree .tag-preview" ), null );
  eMotiveTag.click();
  assert.strictEqual( eLeftPane.scrollTop, 43 );
  assert.strictEqual( aDoc.activeElement.dataset.tagKey, eMotiveTag.dataset.tagKey );
  assert.strictEqual( aDoc.activeElement.getAttribute( "aria-current" ), "page" );
  assert.strictEqual( aDoc.activeElement.tagName, "SPAN" );
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#m-aaaaaa" );
  assert.strictEqual( aDoc.querySelector( "#source-title a" ), null );
  assert.strictEqual( aDoc.querySelector(
    '[data-file-path="intent/tree.md"][aria-current="true"]'
  ), null );
  const nHistoryCurrentTag = aDom.window.history.length;
  aDoc.activeElement.click();
  assert.strictEqual( aDom.window.history.length, nHistoryCurrentTag );
  assert.ok( aDoc.querySelector( "#node-relations" ).textContent.includes(
    "derived-by: #s-bbbbbb"
  ));
  const eDerivedBy = Array.from(
    aDoc.querySelectorAll( "#node-relations-list > li" )
  ).find(( eItem ) => eItem.querySelector( "strong" )?.textContent === "derived-by: " );
  assert.ok( eDerivedBy?.querySelector( ".relationship-targets a" ));
  const eMotiveBreadcrumb = aDoc.querySelector( "#breadcrumbs" );
  assert.ok( eMotiveBreadcrumb.textContent.includes( "m-aaaaaa" ));
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes( sEvil ));
  assert.doesNotMatch( aDoc.querySelector( "#source-file" ).textContent,
    /\{#m-aaaaaa\}/ );
  const aTagHistory = aDom.window.history.state;
  assert.strictEqual( aTagHistory.sPath, "intent/tree.md" );
  assert.ok( aTagHistory.sTagKey );
  assert.strictEqual( aDoc.querySelector( "#injected" ), null );
  assert.notStrictEqual( aDom.window.pwned, true );

  aDoc.querySelector( "#source-location a" ).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "intent/tree.md" );
  const eSourceMarker = aDoc.querySelector( "#source-file .source-tag" );
  assert.ok( eSourceMarker );
  assert.ok( eSourceMarker.textContent.includes( "{#m-aaaaaa}" ));
  assert.deepStrictEqual(
    Array.from( eSourceMarker.querySelectorAll( ".tag" ), ( eTag ) => eTag.textContent ),
    [ "#m-aaaaaa" ]
  );
  assert.match( sHtml, /\.source-tag \.tag \{ color:var\(--accent\); font-weight:700;/ );
  assert.ok( aDoc.querySelector(
    '#source-file .source-tag a.source-reference-tag[href^="#node="]'
  ));
  const eMotiveSourceTag = aDoc.querySelector( "#source-file .source-tag" );
  const eMotiveReference = eMotiveSourceTag.querySelector(
    "a.source-reference-tag"
  );
  eMotiveReference.focus();
  eMotiveReference.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#m-aaaaaa" );

  aDoc.querySelector( "#tab-s" ).click();
  const eSpecFile = aDoc.querySelector( '[data-file-path="specs/tree.md"]' );
  assert.ok( eSpecFile );
  eSpecFile.click();
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="specs/tree.md"]' )
      .getAttribute( "aria-expanded" ),
    "true"
  );
  aDoc.querySelector( "#tab-m" ).click();
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="intent/tree.md"]' )
      .getAttribute( "aria-expanded" ),
    "false"
  );
  aDoc.querySelector( "#tab-s" ).click();
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="specs/tree.md"]' )
      .getAttribute( "aria-expanded" ),
    "true"
  );
  assert.strictEqual( aDoc.querySelectorAll( "#source-file .source-tag" ).length,
    aDoc.querySelectorAll( "#file-tree .tag-button" ).length );
  const eSpecTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent.includes( "s-bbbbbb" ));
  assert.ok( eSpecTag );
  assert.strictEqual( eSpecTag.textContent, "#s-bbbbbb" );
  assert.match( eSpecTag.title, /The tree browser shows linked nodes/ );
  eLeftPane.scrollTop = 71;
  eSpecTag.focus();
  eSpecTag.click();
  assert.strictEqual( eLeftPane.scrollTop, 71 );
  assert.strictEqual( aDoc.activeElement.dataset.tagKey, eSpecTag.dataset.tagKey );
  assert.strictEqual( aDoc.activeElement.getAttribute( "aria-current" ), "page" );
  assert.strictEqual( aDoc.activeElement.tagName, "SPAN" );
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#s-bbbbbb" );
  assert.strictEqual( aDoc.querySelector(
    '[data-file-path="specs/tree.md"][aria-current="true"]'
  ), null );
  assert.ok( aDoc.querySelector( "#node-relations" ).textContent.includes(
    "derived-from: #m-aaaaaa"
  ));
  assert.ok( aDoc.querySelector( "#breadcrumbs" ).textContent.includes( "s-bbbbbb" ));
  assert.ok( aDoc.querySelector( "#breadcrumbs" ).textContent.includes( "#s-bbbbbb" ));
  assert.doesNotMatch( aDoc.querySelector( "#breadcrumbs" ).textContent,
    /The tree browser shows linked nodes/ );
  const aSpecTagHistory = aDom.window.history.state;
  aDoc.querySelector( "#source-location a" ).click();
  const eSpecSourceTag = Array.from(
    aDoc.querySelectorAll( "#source-file .source-tag" )
  ).find(( eTag ) => eTag.dataset.tagKey === eSpecTag.dataset.tagKey );
  assert.ok( eSpecSourceTag );
  eSpecSourceTag.querySelector( "a.source-reference-tag" ).click();
  assert.strictEqual( eLeftPane.scrollTop, 71 );
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "specs/tree.md", "clicking the already selected spec does not reopen it" );
  assert.strictEqual( aDoc.querySelector( "#source-location a" ), null,
    "a repeated click leaves the full-file view in place" );
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes(
    "The tree browser shows linked nodes."
  ));
  assert.ok( aDoc.querySelector( "#file-tree .tag-button[aria-current='page']" ),
    "the selected spec remains highlighted after a repeated click" );
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: aTagHistory
  }));
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#m-aaaaaa" );
  assert.strictEqual( aDoc.querySelector( "#context-path" ).hidden, true );
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: aSpecTagHistory
  }));
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#s-bbbbbb" );
  aDoc.querySelector( "#tab-t" ).click();
  assert.ok( aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ));
  aDoc.querySelector( "#tab-c" ).click();
  assert.ok( aDoc.querySelector( '[data-file-path="src/tree.js"]' ));
  aDoc.querySelector( "#tab-g" ).click();
  assert.strictEqual( aDoc.querySelector( "#tab-g" ).getAttribute( "aria-selected" ),
    "true" );
  assert.ok( aDoc.querySelector( '[data-file-path="guidance/tree.md"]' ));
  aDom.window.close();
});

// @proves s-kwgrcr
// @proves s-m9y3o3
// @proves s-9b815b
// @proves s-af9xzw
// @proves s-y33kl5
// @proves s-gq2i9j
// @proves s-jgwtzn
// @proves s-uohuko
// @proves s-z172jj
// @proves s-0nmc5q
// @proves s-bsatl8
// @proves s-nhjd7w
// @proves s-lbkj7p
// @proves s-gzi0o2
// @proves s-hb9lk5
// @proves s-128xqn
// @proves s-gafito
// @proves s-0adtt0
// @proves s-zlkapo
/* {#it-uwklao} */ test( "the tree lists module specifications and previews proposed paired colors", () => {
  const aModel = fModel();
  const aInitial = faTreeData( aModel );
  const aCurrent = faTreeData( aModel, {
    aNames: { [ aInitial.vaModule[ 0 ].id ]: "Tree Browser" }
  });
  const aModule = aCurrent.vaModule[ 0 ];
  const aReport = {
    modules: aCurrent.vaModule,
    unassigned_specification_ids: aCurrent.vsUnassignedSpec,
    recommendations: [{
      id: "mod-1234567890abcdef",
      kind: "split",
      recommendation_kind: "specification-split",
      source_module_ids: [ aModule.id ],
      source_colors: [{ id: aModule.id, color: aModule.color }],
      result_modules: [{
        id: "proposed-1234567890abcdef",
        files: [ "src/tree.js" ],
        specification_ids: [ "s-bbbbbb" ],
        source_statement_ids: [ "s-cccccc" ],
        color: "hsl(210 58% 43%)"
      }, {
        id: "proposed-2234567890abcdef",
        files: [ "src/tree-extra.js" ],
        specification_ids: [ "s-dddddd" ],
        source_statement_ids: [],
        color: "hsl(90 58% 43%)"
      }],
      affected_specification_ids: [ "s-bbbbbb", "s-cccccc" ],
      affected_paths: [ "src/tree.js" ],
      evidence: {}
    }, {
      id: "mod-merge000000000",
      kind: "merge",
      recommendation_kind: "module-merge",
      source_module_ids: [ aModule.id, "module-source2" ],
      source_colors: [
        { id: aModule.id, color: aModule.color },
        { id: "module-source2", color: "hsl(42 58% 43%)" }
      ],
      result_modules: [{
        id: "proposed-merge00000000",
        files: [ "src/tree.js" ],
        specification_ids: [ "s-bbbbbb" ],
        color: "hsl(210 58% 43%)"
      }],
      affected_specification_ids: [ "s-bbbbbb" ],
      affected_paths: [ "src/tree.js" ],
      evidence: {}
    }, {
      id: "mod-file-split000000",
      kind: "file-split",
      recommendation_kind: "specification-file-split",
      source_module_ids: [ aModule.id ],
      source_colors: [{ id: aModule.id, color: aModule.color }],
      result_modules: [{
        id: "file-partition-00000001",
        module_id: aModule.id,
        module_name: "Tree Browser",
        files: [ "specs/tree.md" ],
        specification_ids: [ "s-bbbbbb" ],
        source_statement_ids: [ "s-bbbbbb" ],
        test_unit_ids: [],
        implementation_group_ids: [],
        color: aModule.color
      }],
      affected_specification_ids: [ "s-bbbbbb" ],
      affected_paths: [ "specs/tree.md" ],
      evidence: {}
    }]
  };
  const aData = faTreeData( aModel, { aModuleReport: aReport });
  const vaAnimation = [];
  const vaFrame = [];
  const aDom = new JSDOM( fsTreePage( aData ), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.matchMedia = () => ({ matches: false });
      aWindow.requestAnimationFrame = ( fCallback ) => {
        vaFrame.push( fCallback );
        return vaFrame.length;
      };
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        if( this.matches( ".module-members" )){
          return { top: 40, bottom: 140, height: 100 };
        }
        if( this.matches( ".module-button" )){
          return { top: 40, bottom: 80, height: 40 };
        }
        return { top: 0, bottom: 40, height: 40 };
      };
      aWindow.Element.prototype.animate = function( vaKeyframe, aOptions ){
        const aAnimation = {
          eElement: this, vaKeyframe, aOptions, playState: "running"
        };
        vaAnimation.push( aAnimation );
        return aAnimation;
      };
    }
  });
  const fFinishAnimations = () => {
    vaAnimation.forEach(( aAnimation ) => { aAnimation.playState = "finished"; });
    vaFrame.splice( 0 ).forEach(( fCallback ) => fCallback());
  };
  const aDoc = aDom.window.document;
  assert.deepStrictEqual(
    Array.from( aDoc.querySelectorAll( "#file-tabs [role=tab]" ),
      ( eTab ) => eTab.textContent ),
    [ "Modules", "Suggested changes", "Motives", "Specs", "Guidance", "Tests", "Code" ]
  );
  assert.ok( aDoc.querySelector( ".module-button" ).textContent.includes( "Tree Browser" ));
  const eModuleItem = aDoc.querySelector( ".module-entry[data-module-id]" );
  const sModuleId = eModuleItem.dataset.moduleId;
  const fModuleItem = () => aDoc.querySelector(
    `.module-entry[data-module-id="${sModuleId}"]`
  );
  assert.strictEqual( aDoc.querySelector( ".module-button" ).getAttribute( "aria-expanded" ),
    "false", "modules start collapsed" );
  assert.strictEqual( eModuleItem.querySelector( ".module-members" ), null );
  aDoc.querySelector( ".module-button" ).click();
  assert.strictEqual( aDoc.querySelector( ".module-button" ).getAttribute( "aria-expanded" ),
    "true", "activating a module expands its specification list" );
  assert.ok( vaAnimation.some(( aAnimation ) => (
    aAnimation.eElement.classList.contains( "file-tags-rolling-down" )
      && aAnimation.vaKeyframe[ 0 ].height === "0px"
      && aAnimation.vaKeyframe[ 1 ].height === "100px"
  )), "module expansion rolls down" );
  fFinishAnimations();
  assert.ok( fModuleItem().querySelector( ".module-members" ).textContent.includes( "#s-bbbbbb" ));
  assert.match( aDoc.querySelector( "#source-title" ).textContent, /^Module · / );
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes( "#s-bbbbbb" ));
  const eModuleDetailTag = aDoc.querySelector(
    "#source-file .module-detail-list .module-tag-chip"
  );
  assert.ok( eModuleDetailTag, "module detail tags retain their module color class" );
  assert.match( aDoc.querySelector( "style" ).textContent,
    /\.module-tag-chip\s*\{[^}]*background:var\(--module-tag-background\)!important/s,
    "module tag backgrounds override the transparent link rules" );
  Array.from( aDoc.querySelectorAll( ".module-members button" ))
    .find(( eButton ) => eButton.textContent === "#s-bbbbbb" ).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent, "#s-bbbbbb" );
  assert.strictEqual( aDoc.querySelector( "#tab-modules" ).getAttribute( "aria-selected" ),
    "true", "a spec selected from the module view leaves that view active" );
  const eCurrentModuleSpec = Array.from(
    aDoc.querySelectorAll( ".module-members [aria-current=page]" )
  ).find(( eTag ) => eTag.textContent === "#s-bbbbbb" );
  assert.ok( eCurrentModuleSpec, "the selected spec is highlighted in its module" );
  assert.ok( eCurrentModuleSpec.classList.contains( "module-tag-chip" ));
  assert.ok( eCurrentModuleSpec.style.getPropertyValue( "--module-tag-background" ),
    "a spec tag receives its module background color" );
  assert.match( eCurrentModuleSpec.style.getPropertyValue( "--module-tag-foreground" ),
    /^#(?:fff|000)$/,
    "the selected module color chooses a contrasting black or white foreground" );
  const nHistoryLength = aDom.window.history.length;
  const sSelectedTitle = aDoc.querySelector( "#source-title" ).textContent;
  eCurrentModuleSpec.click();
  assert.strictEqual( aDom.window.history.length, nHistoryLength,
    "clicking the already selected spec does not append browser history" );
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent, sSelectedTitle,
    "clicking the already selected spec does not reopen the view" );
  aDoc.querySelector( `.module-button[data-module-id="${sModuleId}"]` ).click();
  assert.strictEqual( fModuleItem().querySelector( ".module-button" ).getAttribute( "aria-expanded" ),
    "false", "activating an expanded module collapses it" );
  assert.ok( fModuleItem().querySelector( ".module-members.file-tags-rolling-up" ),
    "closing members remain for the roll-up animation" );
  assert.ok( vaAnimation.some(( aAnimation ) => (
    aAnimation.eElement.classList.contains( "file-tags-rolling-up" )
      && aAnimation.vaKeyframe[ 0 ].height === "100px"
      && aAnimation.vaKeyframe[ 1 ].height === "0px"
  )), "module collapse rolls up" );
  fFinishAnimations();
  assert.strictEqual( fModuleItem().querySelector( ".module-members" ), null,
    "the closing list is removed after the roll-up" );
  fModuleItem().querySelector( ".module-button" ).click();
  assert.ok( fModuleItem().querySelector( ".module-members" ));
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  Array.from( aDoc.querySelectorAll( ".tag-button" ))
    .find(( eButton ) => eButton.textContent === "#s-bbbbbb" ).click();
  assert.strictEqual( aDoc.querySelector( "#tab-s" ).getAttribute( "aria-selected" ),
    "true", "a spec selected from the spec view leaves that view active" );
  const aSpecSource = aData.vaSource.find(( aSource ) => (
    aSource.sPath === "specs/tree.md"
  ));
  const aSpecTag = aSpecSource.vaTag.find(( aTag ) => (
    aTag.sNodeId === "s:s-bbbbbb"
  ));
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: {
      sPath: aSpecSource.sPath,
      sTagKey: aSpecSource.sPath + "#" + aSpecTag.nStart,
      sNodeId: aSpecTag.sNodeId,
      sTab: "modules",
      vaBreadcrumb: []
    }
  }));
  assert.strictEqual( aDoc.querySelector( "#tab-modules" ).getAttribute( "aria-selected" ),
    "true", "history restores the view preference saved with the selection" );
  aDoc.querySelector( "#tab-suggested" ).click();
  aDoc.querySelector( ".proposal-button" ).click();
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes( "Proposed module 1" ));
  assert.ok( aDoc.querySelector( "#file-tree" ).textContent.includes( "Proposed membership" ));
  assert.strictEqual(
    aDoc.querySelectorAll( "#file-tree .proposal-entry:last-child .module-color-pair" ).length,
    2
  );
  assert.ok( Array.from(
    aDoc.querySelectorAll( "#file-tree .proposal-entry:last-child .module-color-pair" )
  ).every(( ePair ) => ePair.querySelectorAll( "span" ).length === 2 ));
  assert.ok( aDoc.querySelector( "#file-tree" ).textContent.includes( "#s-cccccc (split candidate)" ));
  aDoc.querySelectorAll( ".proposal-button" )[ 1 ].click();
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes( "module-merge" ));
  assert.strictEqual(
    aDoc.querySelectorAll( "#source-file .module-pair-card .module-color-pair span" ).length,
    2
  );
  aDoc.querySelectorAll( ".proposal-button" )[ 2 ].click();
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes(
    "Proposed file organization"
  ));
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes( "Tree Browser" ));
  assert.ok( aDoc.querySelector( "#file-tree" ).textContent.includes( "file partitions" ));
  aDoc.querySelector( ".proposal-button" ).click();
  Array.from( aDoc.querySelectorAll(
    "#file-tree .proposal-entry:last-child .module-members button"
  )).find(( eButton ) => eButton.textContent.includes( "split candidate" )).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent, "#s-cccccc" );
  aDom.window.close();
});

// @proves s-128xqn
// @proves s-gafito
// @proves s-ic5kke
/* {#it-8hc1tm} */ test( "module tag colors render with contrast and shared memberships", () => {
  const aData = faTreeData( fModel());
  const aModule = aData.vaModule.find(( aEntry ) => (
    aEntry.specification_ids.includes( "s-bbbbbb" )
  ));
  aModule.color = "hsl(0 0% 40%)";
  aData.vaModule.push({ ...aModule, id: "module-1234567890abcdef",
    color: "hsl(0 0% 100%)", implementation_groups: [] });
  aData.vaModule.push({
    id: "module-test-file-only", name: "Other file tests",
    color: "hsl(120 58% 43%)", specification_ids: [], files: [],
    implementation_groups: [{ test_paths: [ "test/tree.test.js" ] }]
  });
  const aDom = new JSDOM( fsTreePage( aData ), { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  const eSpec = Array.from( aDoc.querySelectorAll( ".tag-button" )).find(( eTag ) => (
    eTag.textContent === "#s-bbbbbb"
  ));
  assert.ok( eSpec.classList.contains( "module-tag-chip" ));
  assert.match( eSpec.style.getPropertyValue( "--module-tag-background" ),
    /^linear-gradient\(/,
    "tags shared by modules display segmented backgrounds" );
  assert.strictEqual( eSpec.style.getPropertyValue( "--module-tag-foreground" ), "#000",
    "foreground contrast uses the mean RGB component sum" );
  aDoc.querySelector( "#tab-t" ).click();
  aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ).click();
  const eTestTag = Array.from( aDoc.querySelectorAll( ".tag-button" )).find(( eTag ) => (
    eTag.textContent.startsWith( "#ut-1234ab" )
  ));
  assert.ok( eTestTag?.classList.contains( "module-tag-chip" ),
    "test-unit tags inherit the module color" );
  assert.doesNotMatch( eTestTag.style.getPropertyValue( "--module-tag-background" ),
    /^linear-gradient\(/,
    "a test unit does not inherit additional colors from file-level membership" );
  assert.ok( Array.from( aDoc.querySelectorAll( "#file-tree .tag-button" ))
    .every(( eTag ) => !eTag.textContent.includes( "@proves" )),
  "proof directives are hidden from the left navigation; test-unit tags identify tests" );
  aDom.window.close();
});

// @proves s-v96kym
// @proves s-qt3jkb
// @proves s-4rpb0q
/* {#it-lqc5q4} */ test( "test-unit tags show their kind in the tree", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel())), {
    runScripts: "dangerously"
  });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-t" ).click();
  aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ).click();
  const asLabel = Array.from( aDoc.querySelectorAll( ".tag-button" ))
    .map(( eTag ) => eTag.textContent);
  assert.ok( asLabel.some(( sLabel ) => sLabel.startsWith( "#ut-1234ab" )
    && sLabel.includes( "Unit" )));
  assert.ok( asLabel.some(( sLabel ) => sLabel.startsWith( "#it-5678ef" )
    && sLabel.includes( "Integration" )));
  assert.deepStrictEqual(
    asLabel.filter(( sLabel ) => /^#(?:ut|it)-/.test( sLabel )),
    [ "#ut-1234ab · Unit", "#it-5678ef · Integration", "#it-89abcd · Integration" ],
    "the expanded file lists every parsed unit-test and integration-test entry"
  );
  aDom.window.close();
});

/* {#it-hh7tof} */ test( "only the current tree tag is a non-interactive label", () => {
  const aDom = new JSDOM(
    fsTreePage( faTreeData( fModel())), { runScripts: "dangerously" }
  );
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();

  const fTag = ( sId ) => Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent === sId );
  const eFirst = fTag( "#s-bbbbbb" );
  const eOther = fTag( "#s-cccccc" );
  assert.strictEqual( eFirst.tagName, "BUTTON" );
  assert.strictEqual( eOther.tagName, "BUTTON" );

  eFirst.click();
  const eSelected = fTag( "#s-bbbbbb" );
  assert.strictEqual( eSelected.tagName, "SPAN" );
  assert.strictEqual( eSelected.getAttribute( "aria-current" ), "page" );
  const aSelectedState = aDom.window.history.state;
  eSelected.click();
  assert.strictEqual( aDom.window.history.state, aSelectedState );

  fTag( "#s-cccccc" ).click();
  assert.strictEqual( fTag( "#s-cccccc" ).tagName, "SPAN" );
  assert.strictEqual( fTag( "#s-bbbbbb" ).tagName, "BUTTON" );
  aDom.window.close();
});

// @proves s-jgwtzn
// @proves s-f3680t
/* {#it-o5i0w3} */ test( "the tree explains when no current modularization report is available", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel())), {
    runScripts: "dangerously"
  });
  const aDoc = aDom.window.document;
  assert.strictEqual( aDoc.querySelector( "#tab-suggested" ), null );
  assert.match( aDoc.querySelector( "#file-tree" ).textContent,
    /Run concord modularize to create a Suggested changes report/ );
  aDom.window.close();
});

// @proves s-futoa8
// @proves s-pcwu6w
/* {#it-welhyr} */ test( "file switches roll closed and open contents around a stationary row", () => {
  const vaFrame = [];
  const vaAnimation = [];
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel() )), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.matchMedia = () => ({ matches: false });
      aWindow.requestAnimationFrame = ( fCallback ) => {
        vaFrame.push( fCallback );
        return vaFrame.length;
      };
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        if( this.matches( ".file-tags" )){
          const nHeight = Number( this.dataset.mockHeight );
          return { height: Number.isFinite( nHeight ) ? nHeight : 100 };
        }
        if( this.matches( ".file-button" )){
          const ePane = aWindow.document.getElementById( "left-pane" );
          let nTop = 0;
          for( const eEntry of aWindow.document.querySelectorAll(
            "#file-tree > .file-entry"
          )){
            if( eEntry.querySelector( ".file-button" ) === this ){ break;}
            nTop += 40;
            const eTags = eEntry.querySelector( ":scope > .file-tags" );
            if( eTags ){
              const nHeight = Number( eTags.dataset.mockHeight );
              nTop += Number.isFinite( nHeight ) ? nHeight : 100;
            }
          }
          const nViewportTop = nTop - ePane.scrollTop;
          return { top: nViewportTop, bottom: nViewportTop + 40, height: 40 };
        }
        return { top: 0, bottom: 40, height: 40 };
      };
      aWindow.Element.prototype.animate = function( vaKeyframe, aOptions ){
        const aAnimation = {
          eElement: this, vaKeyframe, aOptions, playState: "running"
        };
        this.dataset.mockHeight = String(
          Number.parseFloat( vaKeyframe[ 0 ].height ) || 0
        );
        vaAnimation.push( aAnimation );
        return aAnimation;
      };
    }
  });
  const aDoc = aDom.window.document;
  const eLeftPane = aDoc.querySelector( "#left-pane" );
  aDoc.querySelector( "#tab-m" ).click();
  aDoc.querySelector( '[data-file-path="intent/tree.md"]' ).click();
  const aInitialRollDown = vaAnimation[ 0 ];
  assert.deepStrictEqual(
    Array.from( aInitialRollDown.vaKeyframe, ( aFrame ) => aFrame.height ),
    [ "0px", "100px" ]
  );
  aInitialRollDown.eElement.dataset.mockHeight = "100";
  aInitialRollDown.playState = "finished";
  vaFrame.shift()();

  aDoc.querySelector( "#tab-s" ).click();
  eLeftPane.scrollTop = 250;
  const eSpecFile = aDoc.querySelector( '[data-file-path="specs/tree.md"]' );
  const nClickedTop = eSpecFile.getBoundingClientRect().top;
  eSpecFile.click();
  const aRollUp = vaAnimation.find(( aAnimation ) => (
    aAnimation.eElement.classList.contains( "file-tags-rolling-up" )
  ));
  const aRollDown = vaAnimation.find(( aAnimation ) => (
    aAnimation.eElement.parentElement?.querySelector( ".file-button" )
      ?.dataset.filePath === "specs/tree.md"
  ));
  assert.ok( aRollUp );
  assert.ok( aRollDown );
  assert.deepStrictEqual(
    Array.from( aRollUp.vaKeyframe, ( aFrame ) => aFrame.height ),
    [ "100px", "0px" ]
  );
  assert.deepStrictEqual(
    Array.from( aRollDown.vaKeyframe, ( aFrame ) => aFrame.height ),
    [ "0px", "100px" ]
  );
  aRollUp.eElement.dataset.mockHeight = "35";
  vaFrame.shift()();
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="specs/tree.md"]' )
      .getBoundingClientRect().top,
    nClickedTop
  );
  aRollUp.eElement.dataset.mockHeight = "0";
  aRollDown.eElement.dataset.mockHeight = "100";
  aRollUp.playState = "finished";
  aRollDown.playState = "finished";
  vaFrame.shift()();
  assert.strictEqual(
    aDoc.querySelector( '[data-file-path="specs/tree.md"]' )
      .getBoundingClientRect().top,
    nClickedTop
  );
  aDom.window.close();
});

// @proves s-s906ft
// @proves s-y7h3u2
/* {#it-48xluy} */ test( "Markdown file navigation groups specification tags by headings", () => {
  const aModel = fModel();
  const aSpec = aModel.vaSpecParsed.find(( aFile ) => aFile.sPath === "specs/tree.md" );
  aSpec.sText = "# Purpose\n"
    + "* {#s-bbbbbb}The tree browser shows linked nodes.\n"
    + "## Navigation\n"
    + "* {#s-cccccc}The browser makes the links navigable.\n"
    + "# Other\n"
    + "* {#s-dddddd}An unrelated isolated statement.\n";
  aSpec.vaMarker.forEach(( aMarker ) => {
    const nOffset = aSpec.sText.indexOf( aMarker.sToken );
    aMarker.nOffset = nOffset;
    aMarker.nLine = aSpec.sText.slice( 0, nOffset ).split( "\n" ).length;
  });
  const aSource = faTreeData( aModel ).vaSource.find(( aFile ) => (
    aFile.sPath === "specs/tree.md"
  ));
  assert.deepStrictEqual(
    aSource.vaNavigationGroup.map(( aGroup ) => aGroup.sName ),
    [ "Purpose", "Navigation", "Other" ]
  );
  assert.deepStrictEqual(
    aSource.vaNavigationGroup.map(( aGroup ) => (
      aGroup.vaTag.map(( aTag ) => aTag.sToken.match( /#s-[a-z]+/ )?.[ 0 ] )
    )),
    [[ "#s-bbbbbb" ], [ "#s-cccccc" ], [ "#s-dddddd" ]]
  );
  const aDom = new JSDOM( fsTreePage( faTreeData( aModel )), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.HTMLElement.prototype.scrollIntoView = function(){
        this.dataset.scrolled = "true";
      };
    }
  });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  aDoc.querySelector( ".navigation-group-button" ).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "specs/tree.md" );
  assert.ok( aDoc.querySelector( '[data-source-line="1"]' ));
  assert.strictEqual( aDom.window.history.state.nAnchorLine, 1 );
  aDom.window.close();
});

/* {#it-irdg8w} */ test( "scoped implementation tags nest under overlapping functions and navigate to source", () => {
  const aModel = fModel();
  const aCode = aModel.vaCode[ 0 ];
  aCode.sText = "// @implements s-bbbbbb@0000000\n"
    + "// @tested-by test/tree.test.js\n\n"
    + "// @implements s-cccccc@0000000\n"
    + "function tree() {\n  return 1;\n}\n";
  aModel.aLines.vaImplements = [{
    sId: "s-bbbbbb", sPath: aCode.sPath, nLine: 1,
    nSourceStartLine: 1, nSourceEndLine: 7, bFileWide: true,
    sText: "// @implements s-bbbbbb@0000000", sReason: null
  }, {
    sId: "s-cccccc", sPath: aCode.sPath, nLine: 4,
    nSourceStartLine: 5, nSourceEndLine: 7, bFileWide: false,
    sText: "// @implements s-cccccc@0000000", sReason: null
  }];
  const aTreeData = faTreeData( aModel );
  const aSource = aTreeData.vaSource.find(( aFile ) => aFile.sPath === aCode.sPath );
  const aFunction = aSource.vaNavigationGroup.find(( aGroup ) => (
    aGroup.sName === "tree"
  ));
  assert.ok( aFunction );
  assert.ok( aFunction.vaTag.some(( aTag ) => aTag.sToken.includes( "s-cccccc" )));
  assert.ok( aSource.vaTag.some(( aTag ) => aTag.sToken.includes( "s-bbbbbb" )
    && !aTag.sNavigationGroupKey ));

  const sHtml = fsTreePage( aTreeData );
  const aDom = new JSDOM( sHtml, {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.HTMLElement.prototype.scrollIntoView = function(){
        this.dataset.scrolled = "true";
      };
    }
  });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-c" ).click();
  aDoc.querySelector( '[data-file-path="src/tree.js"]' ).click();
  const eFunction = aDoc.querySelector( '[data-navigation-group^="function:"]' );
  assert.ok( eFunction );
  eFunction.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "src/tree.js" );
  assert.ok( aDoc.querySelector( "#source-file .source-code" )
    .querySelector( '[data-source-line="5"]' ));
  assert.strictEqual( aDom.window.history.state.nAnchorLine, 5 );
  aDom.window.close();
});

// @proves s-g26vpi
// @proves s-mj7kdq
// @proves s-56duwf
// @proves s-46e2n8
/* {#it-ovux5z} */ test( "left selections preserve position while source aligns", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel() )), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      Object.defineProperty( aWindow.HTMLElement.prototype, "clientHeight", {
        get(){
          return this.id === "left-pane" ? 600
            : this.id === "source-view" ? 900 : 40;
        }
      });
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        const ePane = [ "left-pane", "source-view" ].includes( this.id )
          ? this : this.closest( "#left-pane, #source-view" );
        const nScrollTop = ePane === this ? 0 : ePane?.scrollTop || 0;
        const nLayoutTop = this.id === "left-pane"
          || this.id === "source-view" ? 0
          : this.id === "source-file" ? 600
          : this.matches( ".file-button" ) ? 400
              : this.matches( ".tag-button" ) ? 900
              : this.matches( ".navigation-group-button[aria-current='page']" )
                ? 300
                : this.matches( ".navigation-group-button" ) ? 1000
                  : this.hasAttribute( "data-source-line" ) ? 1500 : 0;
        const nTop = nLayoutTop - nScrollTop;
        return {
          top: nTop, bottom: nTop + 40, left: 0, right: 400,
          width: 400, height: 40, x: 0, y: nTop
        };
      };
    }
  });
  const eDoc = aDom.window.document;
  const eLeft = eDoc.querySelector( "#left-pane" );
  const eRight = eDoc.querySelector( "#source-view" );
  eDoc.querySelector( "#tab-s" ).click();
  eDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  assert.strictEqual( eLeft.scrollTop, 0 );
  assert.strictEqual( eRight.scrollTop, 300 );
  const eSelectedFile = eDoc.querySelector( ".file-button[aria-current]" );
  assert.strictEqual( eSelectedFile.getBoundingClientRect().top, 400 );
  assert.strictEqual( eDoc.querySelector( "#source-file" )
    .getBoundingClientRect().top, 300 );

  eLeft.scrollTop = 550;
  const eTag = Array.from( eDoc.querySelectorAll( ".tag-button" )).find(
    ( eEntry ) => eEntry.textContent.includes( "s-bbbbbb" )
  );
  const nTagTopBefore = eTag.getBoundingClientRect().top;
  eTag.click();
  const eSelectedTag = eDoc.querySelector( ".tag-button[aria-current]" );
  assert.strictEqual( eSelectedTag.getBoundingClientRect().top, nTagTopBefore );
  assert.strictEqual( eDoc.querySelector( "#source-file" )
    .getBoundingClientRect().top, 300 );

  const eOtherTag = Array.from( eDoc.querySelectorAll( ".tag-button" )).find(
    ( eEntry ) => !eEntry.hasAttribute( "aria-current" )
  );
  const aStyle = aDom.window.getComputedStyle;
  assert.strictEqual( aStyle( eSelectedTag ).display, "block" );
  assert.strictEqual( aStyle( eSelectedTag ).lineHeight,
    aStyle( eOtherTag ).lineHeight );
  assert.strictEqual( aStyle( eSelectedTag ).paddingTop,
    aStyle( eOtherTag ).paddingTop );
  assert.strictEqual( aStyle( eSelectedTag ).paddingBottom,
    aStyle( eOtherTag ).paddingBottom );
  assert.strictEqual( aStyle( eLeft ).overflow, "auto" );
  assert.strictEqual( aStyle( eRight ).overflow, "auto" );
  const nRightScroll = eRight.scrollTop;
  eLeft.scrollTop += 50;
  assert.strictEqual( eRight.scrollTop, nRightScroll );

  eDoc.querySelector( "#tab-c" ).click();
  eDoc.querySelector( '[data-file-path="src/tree.js"]' ).click();
  eLeft.scrollTop = 500;
  const eGroup = eDoc.querySelector(
    '[data-navigation-group^="function:"]'
  );
  const nGroupTopBefore = eGroup.getBoundingClientRect().top;
  eGroup.click();
  const eSelectedGroup = eDoc.querySelector(
    ".navigation-group-button[aria-current='page']"
  );
  assert.strictEqual( eLeft.scrollTop, 0 );
  assert.notStrictEqual( eSelectedGroup.getBoundingClientRect().top,
    nGroupTopBefore );
  assert.strictEqual( eSelectedGroup.getBoundingClientRect().top, 300 );
  assert.strictEqual( eDoc.querySelector( "#source-file [data-source-line]" )
    .getBoundingClientRect().top, 300 );
  aDom.window.close();
});

// @proves s-fjsmy1
/* {#it-4ldtw5} */ test(
  "long breadcrumbs retain the motive and latest nodes", () => {
  const aDom = new JSDOM(
    fsTreePage( faTreeData( fModel())), { runScripts: "dangerously" }
  );
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-t" ).click();
  aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ).click();
  const eTestTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent.startsWith( "#ut-1234ab" ));
  assert.ok( eTestTag );
  eTestTag.click();
  const aState = aDom.window.history.state;
  const fShowPath = ( vaBreadcrumb ) => {
    const aNext = { ...aState, vaBreadcrumb };
    aDom.window.history.replaceState( aNext, "", "#tag=" +
      encodeURIComponent( aNext.sTagKey ));
    aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
      state: aNext
    }));
    return Array.from(
      aDoc.querySelectorAll( "#breadcrumbs li" ),
      ( eItem ) => eItem.textContent
    );
  };
  const sImpl = "impl:#im-d2a381db";
  const sTest = "tu:ut-1234ab";
  assert.deepStrictEqual( fShowPath([
    "m:m-aaaaaa", "s:s-bbbbbb", "s:s-cccccc", sImpl, sTest
  ]), [ "#m-aaaaaa", "…", "#im-d2a381db", "#ut-1234ab · Unit" ]);
  assert.deepStrictEqual( fShowPath([
    "s:s-bbbbbb", "s:s-cccccc", "s:s-dddddd", sImpl, sTest
  ]), [ "…", "#s-dddddd", "#im-d2a381db", "#ut-1234ab · Unit" ]);
  aDom.window.close();
  }
);

// @proves s-vg8mup
/* {#it-lik7je} */ test( "browser Back and Forward restore tree selection", async () => {
  const aDom = new JSDOM(
    fsTreePage( faTreeData( fModel() )),
    { runScripts: "dangerously", url: "https://concord.test/" }
  );
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-m" ).click();
  aDoc.querySelector( "[data-file-path='intent/tree.md']" ).click();
  aDoc.querySelector( "#file-tree .tag-button" ).click();

  const fNextPopState = () => new Promise(( fResolve ) => {
    aDom.window.addEventListener( "popstate", fResolve, { once: true });
  });
  const pBack = fNextPopState();
  aDom.window.history.back();
  await pBack;
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "intent/tree.md" );
  assert.strictEqual( aDoc.querySelector( "#breadcrumbs" ).hidden, true );

  const pForward = fNextPopState();
  aDom.window.history.forward();
  await pForward;
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#m-aaaaaa" );
  assert.ok( aDoc.querySelector( "#breadcrumbs" ).textContent.includes(
    "#m-aaaaaa"
  ));
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes(
    "Human intent for a tree browser"
  ));
  aDom.window.close();
});

// @proves s-vg8mup
// @proves s-0jh0fh
/* {#it-xyssyg} */ test( "same-file selection with a different breadcrumb is history", async () => {
  const aData = faTreeData( fModel());
  const aImplementation = aData.vaNode.find(( aNode ) => (
    aNode.sType === "impl" && aNode.sPath === "src/tree.js"
  ));
  assert.ok( aImplementation );
  const aDom = new JSDOM(
    fsTreePage( aData ),
    { runScripts: "dangerously", url: "https://concord.test/" }
  );
  const aDoc = aDom.window.document;
  const aState = {
    sPath: "src/tree.js",
    sTagKey: null,
    sNodeId: aImplementation.id,
    sTab: "c",
    vaBreadcrumb: [ "m:m-aaaaaa", "s:s-bbbbbb", aImplementation.id ]
  };
  aDom.window.history.replaceState( aState, "", "#file=src%2Ftree.js" );
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: aState
  }));

  const fNextPopState = () => new Promise(( fResolve ) => {
    aDom.window.addEventListener( "popstate", fResolve, { once: true });
  });
  aDoc.querySelector( '[data-file-path="src/tree.js"]' ).click();
  assert.deepStrictEqual(
    Array.from( aDom.window.history.state.vaBreadcrumb ), []
  );
  assert.strictEqual( aDom.window.history.state.sNodeId, null );
  const nSameSelectionHistory = aDom.window.history.length;
  aDoc.querySelector( '[data-file-path="src/tree.js"]' ).click();
  assert.strictEqual( aDom.window.history.length, nSameSelectionHistory,
    "selecting the current occurrence does not add a duplicate history item" );

  const pBack = fNextPopState();
  aDom.window.history.back();
  await pBack;
  assert.deepStrictEqual(
    Array.from( aDom.window.history.state.vaBreadcrumb ),
    [ "m:m-aaaaaa", "s:s-bbbbbb", aImplementation.id ]
  );
  assert.ok( aDoc.querySelector( "#context-path" ).textContent.includes(
    "Human intent for a tree browser"
  ));
  aDom.window.close();
});

// @proves s-18beuw
// @proves s-fnp72m
// @proves s-po5x3x
// @proves s-p7cquo
// @proves s-l54zgw
// @proves s-5nelav
// @proves s-n2fi4h
// @proves s-0scbtx
/* {#it-watte3} */ test( "page selection separates full files from tag snippets", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel() )), {
    runScripts: "dangerously"
  });
  const aDoc = aDom.window.document;
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "Choose a file" );
  assert.strictEqual( aDoc.querySelector( "#source-location" ).hidden, true );
  assert.strictEqual( aDoc.querySelector( "#source-location a" ), null );

  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "specs/tree.md" );
  assert.strictEqual( aDoc.querySelector( "#source-file" ).hidden, false );
  const eTag = Array.from( aDoc.querySelectorAll( "#file-tree .tag-button" ))
    .find(( eButton ) => eButton.textContent === "#s-bbbbbb" );
  assert.ok( eTag );
  assert.doesNotMatch( eTag.textContent, /[{}]/ );
  assert.match( eTag.title, /The tree browser shows linked nodes/ );
  assert.strictEqual( aDoc.querySelector( "#file-tree .tag-preview" ), null );
  eTag.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#s-bbbbbb" );
  assert.strictEqual( aDoc.querySelector( "#file-tree .tag-button[aria-current='page']" )
    .tagName, "SPAN" );
  assert.strictEqual( aDoc.querySelector(
    '[data-file-path="specs/tree.md"][aria-current="true"]'
  ), null );
  const eSourceLocation = aDoc.querySelector( "#source-location" );
  assert.ok( Array.from( eSourceLocation.querySelectorAll( "a" )).some(
    ( eLink ) => eLink.textContent === "specs/tree.md"
  ));
  assert.ok( Array.from( eSourceLocation.querySelectorAll( "a" )).some(
    ( eLink ) => /^L\d+/.test( eLink.textContent )
  ));
  eSourceLocation.querySelector( "a" ).click();
  const eSourceTag = Array.from(
    aDoc.querySelectorAll( "#source-file .source-tag" )
  ).find(( eEntry ) => eEntry.textContent.includes( "{#s-bbbbbb" ));
  assert.ok( eSourceTag );
  assert.deepStrictEqual(
    Array.from( eSourceTag.querySelectorAll( ".tag" ), ( eEntry ) => eEntry.textContent ),
    [ "#s-bbbbbb" ]
  );
  aDom.window.close();
});

// @proves s-21fca6
// @proves s-idz0d3
// @proves s-i9jl91
// @proves s-fjnkuo
// @proves s-znpy76
/* {#it-wgmxwf} */ test( "relationships and context use graph tags and ancestry", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel() )), {
    runScripts: "dangerously"
  });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  const eSpecTag = Array.from( aDoc.querySelectorAll( "#file-tree .tag-button" ))
    .find(( eButton ) => eButton.textContent === "#s-bbbbbb" );
  assert.ok( eSpecTag );
  eSpecTag.click();
  const aSpecState = aDom.window.history.state;
  const sRelationships = aDoc.querySelector( "#node-relations" ).textContent;
  assert.ok( sRelationships.includes( "derived-from: #m-aaaaaa" ));
  assert.ok( sRelationships.includes( "implemented-by: #im-" ));
  assert.ok( sRelationships.includes( "proved-by:" ));
  assert.ok( sRelationships.includes( "#ut-1234ab · Unit" ));
  assert.doesNotMatch( aDoc.querySelector( "#breadcrumbs" ).textContent,
    /The tree browser shows linked nodes/ );
  assert.strictEqual( aDoc.querySelector( "#context-path" ).hidden, true );
  const eUnitRelation = Array.from(
    aDoc.querySelectorAll( "#node-relations-list a" )
  ).find(( eLink ) => eLink.textContent.startsWith( "#ut-1234ab" ));
  assert.ok( eUnitRelation );
  eUnitRelation.click();
  assert.ok( aDoc.querySelector( "#context-path" ).textContent.includes(
    "The tree browser shows linked nodes."
  ));
  assert.ok( aDoc.querySelector( "#context-path" ).textContent.includes(
    "Human intent for a tree browser"
  ));
  const aStateWithoutMotive = {
    ...aSpecState,
    vaBreadcrumb: [ "s:s-bbbbbb" ]
  };
  aDom.window.dispatchEvent( new aDom.window.PopStateEvent( "popstate", {
    state: aStateWithoutMotive
  }));
  assert.ok( aDoc.querySelector( "#context-path" ).textContent.includes(
    "Human intent for a tree browser"
  ));
  aDom.window.close();
});

// @proves s-492yro
// @proves s-bmmmrm
// @proves s-f6hd06
// @proves s-xqmdu3
// @proves s-4rpb0q
// @proves s-4x7kpx
// @proves s-ic5kke
// @proves s-kwgrcr
// @proves s-af9xzw
// @proves s-5siv85
// @proves s-fvq6z2
// @proves s-qtvmr3
/* {#it-2yyvm5} */ test( "artifact tabs expose accessible guidance, test, and module navigation", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel() )), {
    runScripts: "dangerously"
  });
  const aDoc = aDom.window.document;
  const vaTabs = Array.from( aDoc.querySelectorAll( "#file-tabs [role=tab]" ));
  assert.strictEqual( vaTabs[ 0 ].textContent, "Modules" );
  assert.ok( vaTabs.every(( eTab ) => eTab.getAttribute( "aria-label" )
    || eTab.textContent.trim() ));

  aDoc.querySelector( "#tab-g" ).click();
  aDoc.querySelector( '[data-file-path="guidance/tree.md"]' ).click();
  const eGuidanceTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eButton ) => eButton.textContent === "#g-ffffff" );
  assert.ok( eGuidanceTag );
  eGuidanceTag.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#g-ffffff" );
  assert.ok( aDoc.querySelector( "#node-relations" ).textContent.includes(
    "followed-by: src/tree.js"
  ));

  aDoc.querySelector( "#tab-m" ).click();
  aDoc.querySelector( '[data-file-path="intent/tree.md"]' ).click();
  const eMotiveTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eButton ) => eButton.textContent === "#m-aaaaaa" );
  assert.ok( eMotiveTag );
  eMotiveTag.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#m-aaaaaa" );
  assert.strictEqual(
    aDoc.querySelector( "#file-tree .tag-button[aria-current='page']" ).tagName,
    "SPAN"
  );

  aDoc.querySelector( "#tab-c" ).click();
  aDoc.querySelector( '[data-file-path="src/tree.js"]' ).click();
  const vaCodeTags = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  );
  const eImplementationTag = vaCodeTags.find(( eButton ) => (
    eButton.textContent.startsWith( "#im-" )
  ));
  const eDirectiveTag = vaCodeTags.find(( eButton ) => (
    eButton.textContent.startsWith( "@follows " )
  ));
  assert.ok( eImplementationTag );
  assert.ok( eDirectiveTag );
  assert.match( eDirectiveTag.textContent, /^@follows #g-ffffff@[0-9a-f]{7}$/ );
  eImplementationTag.click();
  assert.ok( aDoc.querySelector( "#source-title" ).textContent.startsWith(
    "#im-"
  ));

  aDoc.querySelector( "#tab-t" ).click();
  aDoc.querySelector( '[data-file-path="test/tree.test.js"]' ).click();
  const vaTestTags = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).map(( eButton ) => eButton.textContent );
  assert.ok( vaTestTags.some(( sTag ) => sTag.startsWith( "#ut-1234ab" )));
  assert.ok( vaTestTags.some(( sTag ) => sTag.startsWith( "#it-5678ef" )));
  assert.ok( vaTestTags.some(( sTag ) => sTag.includes( "· Unit" )));
  assert.ok( vaTestTags.some(( sTag ) => sTag.includes( "· Integration" )));
  assert.ok( vaTestTags.every(( sTag ) => !sTag.includes( "@proves" )));
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes( "@proves" ));
  const eSourceUnitTag = Array.from(
    aDoc.querySelectorAll( "#source-file .source-tag" )
  ).find(( eTag ) => eTag.textContent.includes( "#ut-1234ab" ));
  assert.ok( eSourceUnitTag );
  assert.ok( eSourceUnitTag.querySelector( "a" ));
  aDoc.querySelector( "#tab-m" ).focus();
  aDoc.querySelector( "#tab-m" ).dispatchEvent( new aDom.window.KeyboardEvent(
    "keydown", { key: "ArrowRight", bubbles: true }
  ));
  assert.strictEqual( aDoc.querySelector( "#tab-s" ).getAttribute( "aria-selected" ),
    "true" );
  aDom.window.close();
});

// @proves s-g26vpi
// @proves s-mj7kdq
// @proves s-56duwf
/* {#it-tfy5ud} */ test( "tree pane scrolling is independent and selection preserves layout", () => {
  const aDom = new JSDOM( fsTreePage( faTreeData( fModel() )), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      Object.defineProperty( aWindow.HTMLElement.prototype, "clientHeight", {
        get(){
          return this.id === "left-pane" ? 600
            : this.id === "source-view" ? 900 : 40;
        }
      });
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        const ePane = [ "left-pane", "source-view" ].includes( this.id )
          ? this : this.closest( "#left-pane, #source-view" );
        const nScrollTop = ePane === this ? 0 : ePane?.scrollTop || 0;
        const nLayoutTop = this.id === "left-pane" || this.id === "source-view"
          ? 0 : this.id === "source-file" ? 600
            : this.matches( ".file-button" ) ? 400
              : this.matches( ".tag-button" ) ? 900 : 0;
        const nTop = nLayoutTop - nScrollTop;
        return { top: nTop, bottom: nTop + 40, left: 0, right: 400,
          width: 400, height: 40, x: 0, y: nTop };
      };
    }
  });
  const aDoc = aDom.window.document;
  const eLeft = aDoc.querySelector( "#left-pane" );
  const eRight = aDoc.querySelector( "#source-view" );
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/tree.md"]' ).click();
  assert.strictEqual( eRight.scrollTop, 300 );
  eLeft.scrollTop = 550;
  const eTag = Array.from( aDoc.querySelectorAll( ".tag-button" )).find(
    ( eEntry ) => eEntry.textContent === "#s-bbbbbb"
  );
  const nTagTop = eTag.getBoundingClientRect().top;
  eTag.click();
  assert.strictEqual(
    aDoc.querySelector( ".tag-button[aria-current='page']" ).getBoundingClientRect().top,
    nTagTop
  );
  const nRightScroll = eRight.scrollTop;
  eLeft.scrollTop += 50;
  assert.strictEqual( eRight.scrollTop, nRightScroll );
  const eSelectedTag = aDoc.querySelector( ".tag-button[aria-current='page']" );
  const eOtherTag = Array.from( aDoc.querySelectorAll( ".tag-button" )).find(
    ( eEntry ) => eEntry !== eSelectedTag
  );
  const fStyle = aDom.window.getComputedStyle;
  assert.strictEqual( fStyle( eSelectedTag ).lineHeight, fStyle( eOtherTag ).lineHeight );
  assert.strictEqual( fStyle( eSelectedTag ).paddingTop, fStyle( eOtherTag ).paddingTop );
  assert.strictEqual( fStyle( eSelectedTag ).paddingBottom,
    fStyle( eOtherTag ).paddingBottom );
  aDom.window.close();
});

/* {#it-xmdpl9} */ test( "tree help returns usage without loading project configuration", () => {
  let sOut = "";
  let sErr = "";
  const cExit = fzTree(
    [ "--help" ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { faTreeModel: () => { throw new Error( "help loaded the project" ); } }
  );
  assert.strictEqual( cExit, 0 );
  assert.match( sOut, /usage: concord tree/ );
  assert.strictEqual( sErr, "" );
});

// @proves s-7buwlw
// @proves s-87u29g
// @proves s-77jgxd
// @proves s-pibra6
// @proves s-7buwlw
// @proves s-les80t
// @proves s-ou7iko
/* {#it-93zh4n} */ test( "selected snippets render Markdown and highlight code without executing source", () => {
  const aModel = fModel( "Human **intent** for a tree browser" );
  const sTick = String.fromCharCode( 96 );
  const sMarkdown = "# Rendered **title**\n\n"
    + "* {#s-fmt001} A **bold** phrase with " + sTick
    + "inline code" + sTick + ".\n"
    + "  continuation text stays in the same bullet.\n"
    + "* {#s-fmt002} <script>window.pwned=true</script>\n";
  const aMarkdown = {
    sPath: "specs/render.md", sText: sMarkdown,
    vaMarker: [
      faMarker( "s", "s-fmt001", "A bold phrase with inline code.",
        "specs/render.md", 3, sMarkdown.indexOf( "{#s-fmt001}" )),
      faMarker( "s", "s-fmt002", "<script>window.pwned=true</script>",
        "specs/render.md", 5, sMarkdown.indexOf( "{#s-fmt002}" ))
    ]
  };
  aModel.vaSpecParsed.push( aMarkdown );
  aModel.vaMarker.push( ...aMarkdown.vaMarker );
  aModel.aRootRefs.vaList.push({
    aMarker: aMarkdown.vaMarker[ 0 ],
    sReason: null,
    vaRef: [{ aTarget: aModel.vaMarker.find(( aMarker ) => (
      aMarker.sType === "m"
    )), sReason: null }]
  });
  const sJs = "// @implements s-bbbbbb@0000000\nconst answer = 42;\n";
  aModel.vaCode.push({ sPath: "src/render.js", sText: sJs });
  aModel.aLines.vaImplements.push({
    sId: "s-bbbbbb", sPath: "src/render.js", nLine: 1,
    nSourceStartLine: 1, nSourceEndLine: 3, bFileWide: true,
    sText: "// @implements s-bbbbbb@0000000", sReason: null
  });

  const aDom = new JSDOM( fsTreePage( faTreeData( aModel )), {
    runScripts: "dangerously"
  });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-s" ).click();
  aDoc.querySelector( '[data-file-path="specs/render.md"]' ).click();
  assert.ok( aDoc.querySelector( "#source-file.markdown-snippet h1 strong" ));
  const eBullet = aDoc.querySelector( "#source-file.markdown-snippet li" );
  assert.ok( eBullet );
  assert.ok( eBullet.textContent.includes( "continuation text stays in the same bullet." ));
  assert.strictEqual(
    aDoc.querySelectorAll( "#source-file.markdown-snippet > p" ).length, 0
  );
  assert.strictEqual(
    aDoc.querySelectorAll( "#source-file .source-tag" ).length, 2
  );
  assert.strictEqual( aDoc.querySelector( "#source-file script" ), null );
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes(
    "<script>window.pwned=true</script>"
  ));
  const aTag = Array.from( aDoc.querySelectorAll( "#file-tree .tag-button" ) )
    .find(( eTag ) => eTag.textContent === "#s-fmt001" );
  assert.ok( aTag );
  aTag.click();
  assert.ok( aDoc.querySelector( "#source-file.markdown-snippet strong" ));
  assert.ok( aDoc.querySelector( "#source-file.markdown-snippet code" ));
  assert.strictEqual( aDoc.querySelector( "#context-path" ).hidden, true );
  assert.match( aDoc.querySelector( "style" ).textContent,
    /#source-file\.markdown-snippet blockquote,\.context-text\.markdown-snippet blockquote \{[^}]*border-left:3px solid var\(--accent\)/ );

  const aRawHtmlTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent === "#s-fmt002" );
  assert.ok( aRawHtmlTag );
  aRawHtmlTag.click();
  assert.strictEqual( aDoc.querySelector( "#source-file script" ), null );
  assert.ok( aDoc.querySelector( "#source-file" ).textContent.includes(
    "<script>window.pwned=true</script>"
  ));
  assert.notStrictEqual( aDom.window.pwned, true );

  aDoc.querySelector( "#tab-c" ).click();
  aDoc.querySelector( '[data-file-path="src/render.js"]' ).click();
  assert.ok( aDoc.querySelector( "#source-file.code-snippet code.language-javascript" ));
  assert.ok( aDoc.querySelector( "#source-file .token-keyword" ).textContent
    .includes( "const" ));
  assert.ok( aDoc.querySelector( "#source-file .source-tag" ));
  assert.strictEqual( aDoc.querySelector( "#source-file .token-number" ).textContent,
    "42" );
  const aImplementationTag = Array.from(
    aDoc.querySelectorAll( "#file-tree .tag-button" )
  ).find(( eTag ) => eTag.textContent.startsWith( "#im-" ));
  assert.ok( aImplementationTag );
  aImplementationTag.click();
  assert.ok( aDoc.querySelector( "#source-file.code-snippet code.language-javascript" ));
  assert.ok( aDoc.querySelector( "#source-file .token-keyword" ));
  assert.ok( aDoc.querySelector( "#source-file .token-keyword" ).textContent
    .includes( "const" ));
  assert.strictEqual( aDoc.querySelector( "#source-file .token-number" ).textContent,
    "42" );
  aDom.window.close();
});
