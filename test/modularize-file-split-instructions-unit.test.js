"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faRecommendations } = require( "../scripts/modularization.js" );
const { fzMain } = require( "../scripts/modularize.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `modularize-file-split-instructions-unit-${process.pid}` );

const fModel = () => ({
  aLines: {
    vaImplements: [
      { sPath: "src/alpha.js", sReason: null, sId: "s-alpha",
        sImplementationId: "11111111", nSourceStartLine: 1, nSourceEndLine: 2 },
      { sPath: "src/beta.js", sReason: null, sId: "s-beta",
        sImplementationId: "22222222", nSourceStartLine: 1, nSourceEndLine: 2 }
    ],
    vaTestedBy: []
  },
  vaMarker: [
    { sType: "s", sId: "s-alpha", sPath: "specs/mixed.md",
      sText: "Alpha obligation.", bMalformed: false },
    { sType: "s", sId: "s-beta", sPath: "specs/mixed.md",
      sText: "Beta obligation.", bMalformed: false }
  ],
  vaSupersession: [],
  aRootRefs: { vaList: [] },
  vaTestParsed: [{ sPath: "test/mixed.test.js", vaCall: [
    { sKind: "test", sUnitId: "ut-aaaaaa", vaStmt: [{ sId: "s-alpha" }] },
    { sKind: "test", sUnitId: "ut-bbbbbb", vaStmt: [{ sId: "s-beta" }] }
  ]}],
  vaCode: [
    { sPath: "src/alpha.js", sText: "export const alpha = true;\n" },
    { sPath: "src/beta.js", sText: "export const beta = true;\n" }
  ]
});

beforeEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/modularization.md
// @proves s-5dvpqv
// @proves s-7kswmf
/* {#ut-5n7q2a} */ test( "file-split review output names grouped artifacts and move instructions without editing them", () => {
  const aModel = fModel();
  const sBefore = JSON.stringify( aModel );
  const vsProtected = [
    [ "specs/mixed.md", "{#s-alpha} Alpha obligation.\n{#s-beta} Beta obligation.\n" ],
    [ "test/mixed.test.js", "test source\n" ],
    [ "src/alpha.js", "export const alpha = true;\n" ],
    [ "src/beta.js", "export const beta = true;\n" ]
  ];
  vsProtected.forEach(([ sRelative, sText ]) => {
    const sPath = path.join( sRoot, sRelative );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, sText );
  });
  const vaRecommendations = faRecommendations( aModel );
  const aSpec = vaRecommendations.find(( aRec ) => (
    aRec.kind === "specification-file-split"
  ));
  const aTest = vaRecommendations.find(( aRec ) => (
    aRec.kind === "test-file-split"
  ));
  assert.ok( aSpec );
  assert.ok( aTest );

  const fView = ( sId ) => {
    let sOut = "", sErr = "";
    const cExit = fzMain([ "--view", sId ], sRoot,
      ( sText ) => { sOut += sText; }, ( sText ) => { sErr += sText; }, {
        faContextModel: () => ({ sProblem: null, aModel }),
        vsIntentDir: [ "intent" ],
        faReadModuleNames: () => ({ sProblem: null, nVersion: 4,
          aNames: {}, aLegacyNames: {} }),
        faReadModuleReport: () => ({ sProblem: null, aReport: null }),
        faModuleNamesForCurrent: ( aRead, vaModule ) => ({
          aNames: aRead.aNames, aLegacyNames: aRead.aLegacyNames,
          bChanged: false
        }),
        fzWriteModuleReport: () => {}
      });
    assert.strictEqual( cExit, 0, sErr );
    return JSON.parse( sOut );
  };

  const aSpecView = fView( aSpec.id );
  assert.deepStrictEqual( aSpecView.candidate.affected_paths, [ "specs/mixed.md" ] );
  assert.deepStrictEqual( aSpecView.candidate.module_groups.map(( aGroup ) => (
    aGroup.source_statement_ids
  )), [[ "s-alpha" ], [ "s-beta" ]]);
  assert.match( aSpecView.instructions,
    /split the named specification file into one file per listed module group/i );
  assert.match( aSpecView.instructions,
    /preserve each statement's exact text, id, roots, and heading ancestry/i );

  const aTestView = fView( aTest.id );
  assert.deepStrictEqual( aTestView.candidate.affected_paths, [ "test/mixed.test.js" ] );
  assert.deepStrictEqual( aTestView.candidate.module_groups.map(( aGroup ) => (
    aGroup.test_unit_ids
  )), [[ "#ut-aaaaaa" ], [ "#ut-bbbbbb" ]]);
  assert.match( aTestView.instructions,
    /split module-assigned unit tests into files for their single module, and preserve integration tests together as a separate unassigned group/i );

  assert.strictEqual( JSON.stringify( aModel ), sBefore,
    "reviewing either proposal leaves ids, statements, and proof groups unchanged" );
  vsProtected.forEach(([ sRelative, sText ]) => {
    assert.strictEqual( fs.readFileSync( path.join( sRoot, sRelative ), "utf8" ), sText,
      "reviewing a proposal does not rewrite or move project files" );
  });
});
