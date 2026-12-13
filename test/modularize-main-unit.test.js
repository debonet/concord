"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/modularize.js" );
const { faRecommendations } = require( "../scripts/modularization.js" );

const sRoot = path.join( __dirname, "..", "tmp", "modularize-main-unit-" + process.pid );
const fModel = () => ({
  aLines: {
    vaImplements: [
      { sPath: "src/shared.js", sReason: null, sId: "s-aaaaaa",
        nSourceStartLine: 2, nSourceEndLine: 8 },
      { sPath: "src/shared.js", sReason: null, sId: "s-bbbbbb",
        nSourceStartLine: 10, nSourceEndLine: 18 }
    ],
    vaTestedBy: [
      { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-aaaaaa",
        sTestKind: "unit", nSourceStartLine: 2, nSourceEndLine: 8 },
      { sPath: "src/shared.js", sReason: null, sTestUnitId: "ut-bbbbbb",
        sTestKind: "unit", nSourceStartLine: 10, nSourceEndLine: 18 }
    ]
  },
  vaMarker: [
    { sType: "s", sId: "s-aaaaaa", sPath: "spec/a.md", bMalformed: false },
    { sType: "s", sId: "s-bbbbbb", sPath: "spec/a.md", bMalformed: false },
    { sType: "m", sId: "m-deci01", sPath: "intent/review.md",
      sText: "Review this module boundary.", bMalformed: false }
  ],
  vaSupersession: [],
  aRootRefs: { vaList: [] },
  vaTestParsed: [],
  vaCode: [{ sPath: "src/shared.js", sText: "const a = 1;\nconst b = 2;\n" }]
});

beforeEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-zu8917
/* {#ut-dyvfm4} */ test( "modularize returns and records a static recommendation", () => {
  const aModel = fModel();
  let sOut = "", sErr = "";
  let aRecorded = null;
  const fRun = ( vsArg ) => {
    sOut = "";
    sErr = "";
    const nExit = fzMain( vsArg, sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        faContextModel: () => ({ sProblem: null, aModel }),
        vsIntentDir: [ "intent" ],
        faModules: () => ({ modules: [] }),
        faModuleReport: () => ({ modules: [] }),
        fzWriteModuleReport: () => {},
        fzWriteDecision: ( sRootForWrite, aRecord ) => { aRecorded = aRecord; }
      });
    return { nExit, sOut, sErr };
  };

  const aNext = fRun([ "--next" ]);
  assert.strictEqual( aNext.nExit, 0, aNext.sErr );
  const aResult = JSON.parse( aNext.sOut );
  assert.ok( aResult.candidate );
  assert.strictEqual( aResult.candidate.kind, "code-split" );
  assert.ok( aResult.candidate.id );
  assert.ok( aResult.remaining_count > 0 );

  const aMark = fRun([
    "--mark", aResult.candidate.id, "acted-upon",
    "--note", "Reviewed the module boundary.", "--intent", "m-deci01"
  ]);
  assert.strictEqual( aMark.nExit, 0, aMark.sErr );
  assert.deepStrictEqual( JSON.parse( aMark.sOut ), {
    recorded: true,
    recommendation_id: aResult.candidate.id,
    disposition: "acted-upon",
    intent_id: "m-deci01",
    remaining_count: aResult.remaining_count - 1
  });
  assert.deepStrictEqual(
    [ aRecorded.id, aRecorded.disposition, aRecorded.intent_id ],
    [ aResult.candidate.id, "acted-upon", "m-deci01" ]
  );
});

// @proves s-ohlodn
/* {#ut-f3i6bz} */ test( "modularize rejects an unsupported disposition before reading or writing state", () => {
  let sOut = "", sErr = "", cContextRead = 0, cDecisionWrite = 0;
  const nExit = fzMain([
    "--mark", "mod-0000000000000000", "not-a-disposition",
    "--note", "Reviewed the proposed change.", "--intent", "m-deci01"
  ], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: () => {
      cContextRead += 1;
      throw new Error( "an invalid option must be rejected before context read" );
    },
    fzWriteDecision: () => { cDecisionWrite += 1; }
  });

  assert.strictEqual( nExit, 2 );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /^usage: concord modularize/ );
  assert.strictEqual( cContextRead, 0 );
  assert.strictEqual( cDecisionWrite, 0 );
});

// @proves s-uyfi8b
// @proves s-4mr6tc
/* {#ut-exz2kl} */ test( "modularize gives preservation and cross-module handling instructions for file splits", () => {
  const aModel = {
    aLines: {
      vaImplements: [
        { sPath: "src/a.js", sReason: null, sId: "s-aaaaaa",
          nSourceStartLine: 2, nSourceEndLine: 8 },
        { sPath: "src/b.js", sReason: null, sId: "s-bbbbbb",
          nSourceStartLine: 2, nSourceEndLine: 8 }
      ],
      vaTestedBy: [
        { sPath: "src/a.js", sReason: null, sTestUnitId: "ut-aaaaaa",
          sTestKind: "unit", nSourceStartLine: 2, nSourceEndLine: 8 },
        { sPath: "src/b.js", sReason: null, sTestUnitId: "ut-bbbbbb",
          sTestKind: "unit", nSourceStartLine: 2, nSourceEndLine: 8 }
      ]
    },
    vaMarker: [
      { sType: "s", sId: "s-aaaaaa", sPath: "specs/mixed.md",
        sText: "First module obligation.", bMalformed: false },
      { sType: "s", sId: "s-bbbbbb", sPath: "specs/mixed.md",
        sText: "Second module obligation.", bMalformed: false }
    ],
    vaSupersession: [],
    aRootRefs: { vaList: [] },
    vaTestParsed: [{
      sPath: "test/mixed.test.js",
      vaCall: [
        { sKind: "test", sUnitId: "ut-aaaaaa",
          vaStmtLinked: [{ sId: "s-aaaaaa" }] },
        { sKind: "test", sUnitId: "ut-bbbbbb",
          vaStmtLinked: [{ sId: "s-bbbbbb" }] },
        { sKind: "test", sUnitId: "ut-cccccc", sTestKind: "unit",
          vaStmtLinked: [{ sId: "s-aaaaaa" }, { sId: "s-bbbbbb" }] },
        { sKind: "test", sUnitId: "it-dddddd", sTestKind: "integration",
          vaStmtLinked: [{ sId: "s-aaaaaa" }, { sId: "s-bbbbbb" }] }
      ]
    }],
    vaCode: [
      { sPath: "src/a.js", sText: "const a = true;\n" },
      { sPath: "src/b.js", sText: "const b = true;\n" }
    ]
  };
  const vaRecommendations = faRecommendations( aModel );
  const aSpecSplit = vaRecommendations.find(( aRec ) => (
    aRec.kind === "specification-file-split"
  ));
  const aTestSplit = vaRecommendations.find(( aRec ) => (
    aRec.kind === "test-file-split"
  ));
  assert.ok( aSpecSplit, "the fixture has distinct implementation modules" );
  assert.ok( aTestSplit, "the fixture has proof groups for both modules in one test file" );

  const fView = ( sId ) => {
    let sOut = "", sErr = "";
    const nExit = fzMain([ "--view", sId ], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        faContextModel: () => ({ sProblem: null, aModel }),
        vsIntentDir: [ "intent" ],
        fzWriteModuleReport: () => {}
      });
    assert.strictEqual( nExit, 0, sErr );
    return JSON.parse( sOut ).instructions;
  };
  const sSpecInstructions = fView( aSpecSplit.id );
  assert.match( sSpecInstructions, /preserve each statement's exact text, id, roots, and heading ancestry/i );
  assert.match( sSpecInstructions, /move each complete statement as a unit/i );
  assert.match( sSpecInstructions, /verify every resulting file maps to one module/i );

  const sTestInstructions = fView( aTestSplit.id );
  assert.match( sTestInstructions, /split module-assigned unit tests.*single module/i );
  assert.match( sTestInstructions, /integration tests together as a separate unassigned group/i );
  assert.match( sTestInstructions, /preserve every test-unit identity, body, behavior, and proof link/i );
  assert.match( sTestInstructions, /unit test that proves statements assigned to multiple modules cannot be divided automatically/i );
  assert.match( sTestInstructions, /ask the human to decide/i );
});
