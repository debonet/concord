"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/spec-coverage.js" );
const {
  faMeasurementForRecords, fsPathMeasurement
} = require( "../scripts/spec-coverage-measure.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = path.join(
  __dirname, "..", "tmp", "spec-coverage-main-query-unit-" + process.pid
);

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirRoot, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

beforeAll(() => {
  fWriteConcord( sDirRoot, {
    spec_directories: [ "specs" ],
    intent_directories: [ "intent" ],
    suites: [ { name: "root", directories: [ "test" ]} ],
    languages: [ "javascript" ],
    read_directories: [ "specs", "intent", "test", "src" ],
    ignored_directories: [],
    coverage: {
      runs: [ { name: "root", directory: "." } ],
      commands_before: [],
      source_directories: [ "src" ],
      review_file: "spec-coverage-review.md"
    }
  });
  [ "specs", "intent", "test", "src" ].forEach(( sDir ) => (
    fs.mkdirSync( path.join( sDirRoot, sDir ), { recursive: true })
  ));
  fWrite( "specs/report.md", "# Report fixture\n" );
  fWrite( "intent/report.md", "# Report fixture intent\n" );
  const sSource = "const zAnswer = 42;\n";
  fWrite( "src/report.js", sSource );
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [],
    avsTextForPath: new Map([[ "src/report.js", sSource ]]),
    aSuite: { root: { cPassed: 2, cFailed: 1, cSkipped: 3 } },
    aGit: { sRevision: "saved-revision", bDirty: true },
    sTime: "2026-12-09T12:34:56.000Z"
  });
  const sPathMeasurement = fsPathMeasurement( sDirRoot );
  fs.mkdirSync( path.dirname( sPathMeasurement ), { recursive: true });
  fs.writeFileSync( sPathMeasurement, JSON.stringify( aMeasurement ));
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-bbd75g
// @proves s-xd7yc0
// @proves s-bnd004
// @proves s-y27nq4
// @proves s-3f92e6
/* {#ut-e6w159} */ test( "fzMain reports the saved measurement without running a suite", () => {
  const sPathMeasurement = fsPathMeasurement( sDirRoot );
  const sBefore = fs.readFileSync( sPathMeasurement, "utf8" );
  let sOut = "";
  let sErr = "";
  const aRunner = {
    fbCommand(){ throw new Error( "--report must not run a command" ); },
    faRunSuite(){ throw new Error( "--report must not run a suite" ); },
    ftGit(){ throw new Error( "--report must not read Git" ); }
  };
  const zResult = fzMain(
    [ "--report" ], sDirRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; },
    { runner: aRunner, fsTime: () => { throw new Error( "--report has no clock" ); } }
  );

  assert.strictEqual( zResult, 1 );
  assert.strictEqual( sErr, "" );
  assert.match( sOut, /revision: saved-revision  dirty: yes  measured: 2026-12-09T12:34:56\.000Z/ );
  assert.match( sOut, /root suite: 2 passed, 1 failed, 3 skipped/ );
  assert.strictEqual( fs.readFileSync( sPathMeasurement, "utf8" ), sBefore );
});

// @proves s-3f92e6
/* {#ut-v3b8n4} */ test( "a measurement without a supported schema is unavailable", () => {
  const sPathMeasurement = fsPathMeasurement( sDirRoot );
  fs.writeFileSync( sPathMeasurement, JSON.stringify({ vaUnit: [], vaRegion: [], aFile: {} }));
  let sOut = "";
  let sErr = "";
  const zResult = fzMain(
    [ "--report" ], sDirRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; },
    { runner: { fbCommand(){ throw new Error( "query must not run a suite" ); }}}
  );
  expect( zResult ).toBe( 1 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toMatch( /measurement is unavailable or incompatible/u );
  expect( sErr ).toMatch( /run concord spec-coverage/u );
});

// @proves s-c05bac
// @proves s-y27nq4
/* {#ut-v1x4q8} */ test( "coverage command supports full measurement and default checkpoint reuse", () => {
  const aConfig = { aCoverage: { vsDirSource: [], vaRun: [] }};
  const aState = { bComplete: true, aConfig,
    aMeasurement: { sRevision: "saved", aSuite: {} },
    aState: { aFile: {}, aTagPath: {}, aTestUnits: {} }};
  const aDeps = {
    faConfigRead: () => ({ sProblem: null, aConfig }),
    fzMeasure: () => 0,
    faStateRead: () => aState,
    fzReport: ( aCtx, aMeasurement ) => {
      aCtx.fWrite( "Coverage report " + aMeasurement.sRevision + "\n" );
      return 0;
    },
    faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [] }),
    faCheckFreshness: () => ({ bReusable: false, vaChangedPath: [] })
  };
  let sOut = "";
  expect( fzMain([ "--full" ], sDirRoot, ( s ) => { sOut += s; },
    () => {}, aDeps )).toBe( 0 );
  expect( sOut ).toContain( "Coverage" );
  sOut = "";
  expect( fzMain([], sDirRoot, ( s ) => { sOut += s; }, () => {}, aDeps ))
    .toBe( 0 );
  expect( sOut ).toContain( "Coverage report saved" );
  sOut = "";
  expect( fzMain([], sDirRoot, ( s ) => { sOut += s; }, () => {}, {
    ...aDeps,
    faCheckFreshness: () => ({ bReusable: true,
      aPrevious: { sId: "saved-checkpoint", sRevision: "saved",
        aEvidence: { cTestUnits: 2, cTestFiles: 1 } } })
  })).toBe( 0 );
  expect( sOut ).toContain( "Coverage: complete (reused checkpoint saved-checkpoint" );

  let sErr = "";
  expect( fzMain([], sDirRoot, () => {}, ( s ) => { sErr += s; }, {
    ...aDeps, faReadDirty: () => ({ sProblem: "malformed dirty queue" })
  })).toBe( 1 );
  expect( sErr ).toContain( "malformed dirty queue" );
  sErr = "";
  expect( fzMain([ "--unknown" ], sDirRoot, () => {},
    ( s ) => { sErr += s; }, aDeps )).toBe( 2 );
  expect( sErr ).toContain( "unknown argument --unknown" );
});
