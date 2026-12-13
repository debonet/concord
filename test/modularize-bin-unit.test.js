"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { fzMain } = require( "../scripts/modularize.js" );

const sRoot = path.join( __dirname, "..", "tmp", "modularize-bin-unit-" + process.pid );
const sBin = path.join( __dirname, "..", "bin", "modularize" );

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

const fRun = ( vsArg ) => {
  let sOut = "", sErr = "";
  const aProcess = {
    argv: [ process.execPath, sBin, ...vsArg ],
    cwd: () => sRoot,
    stdout: { write: ( s ) => { sOut += s; } },
    stderr: { write: ( s ) => { sErr += s; } },
    exitCode: 0
  };
  const fzMainWithFixture = ( ...aArgs ) => fzMain( ...aArgs, {
    faContextModel: () => ({
      sProblem: null,
      aModel: fModel(),
      reader: {
        aConfig: { dirs_intents: [ "intent" ] },
        fvsDirExpanded: () => [ "intent" ]
      }
    }),
    vsIntentDir: [ "intent" ],
    faModules: () => ({ modules: [] }),
    faModuleReport: () => ({ modules: [] }),
    fzWriteModuleReport: () => {},
    fzSaveModuleNames: () => {}
  });
  vm.runInNewContext( fs.readFileSync( sBin, "utf8" ), {
    require: ( sRequest ) => {
      assert.strictEqual( sRequest, "../scripts/modularize.js" );
      return { fzMain: fzMainWithFixture };
    },
    process: aProcess
  }, { filename: sBin });
  return { nExit: aProcess.exitCode, sOut, sErr };
};

beforeEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-odupqk
// @proves s-pahj81
// @proves s-zu8917
/* {#ut-557bp2} */ test( "modularize binary runs next and mark through its command entry point", () => {
  const aFirst = fRun([ "--next" ]);
  assert.strictEqual( aFirst.nExit, 0, aFirst.sErr );
  assert.strictEqual( aFirst.sErr, "" );
  const aResult = JSON.parse( aFirst.sOut );
  assert.ok( aResult.candidate );
  assert.ok( aResult.candidate.id );
  assert.ok( aResult.candidate.independence_score !== undefined );
  assert.match( aResult.instructions, /Review this code-split recommendation/ );
  assert.ok( aResult.remaining_count > 0 );

  const aRepeated = JSON.parse( fRun([ "--next" ]).sOut );
  assert.strictEqual( aRepeated.candidate.id, aResult.candidate.id,
    "reading the next candidate leaves the review queue unchanged" );

  const aMarked = fRun([
    "--mark", aResult.candidate.id, "acted-upon",
    "--note", "Reviewed the implementation evidence.", "--intent", "m-deci01"
  ]);
  assert.strictEqual( aMarked.nExit, 0, aMarked.sErr );
  assert.deepStrictEqual( JSON.parse( aMarked.sOut ), {
    recorded: true,
    recommendation_id: aResult.candidate.id,
    disposition: "acted-upon",
    intent_id: "m-deci01",
    remaining_count: aResult.remaining_count - 1
  });
  const aEmpty = JSON.parse( fRun([ "--next" ]).sOut );
  assert.strictEqual( aEmpty.remaining_count, 0 );
  assert.strictEqual( aEmpty.candidate, null );
});
