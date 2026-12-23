"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fzReport } = require( "../scripts/spec-coverage-query.js" );
const {
  faMeasurementForRecords, fsHashForRegion
} = require( "../scripts/spec-coverage-measure.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = path.join(
  __dirname, "..", "tmp", "spec-coverage-report-unit-" + process.pid
);

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirRoot, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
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
  fWrite( "src/report.js", "const zAnswer = 42;\n" );
});

// @proves s-o37apk
/* {#ut-gqkiyt} */ test( "report classifies source regions using the configured review file", () => {
  const sPathReview = "reviews/coverage-review.md";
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
      review_file: sPathReview
    }
  });
  const aConfigRead = new ConfigReader( sDirRoot ).faConfig();
  assert.strictEqual( aConfigRead.sProblem, null );
  assert.strictEqual( aConfigRead.aConfig.aCoverage.sPathReview, sPathReview );

  const sSource = fs.readFileSync( path.join( sDirRoot, "src/report.js" ), "utf8" );
  const sHash = fsHashForRegion( sSource.split( "\n" ), 1, 1 );
  fWrite( "spec-coverage-review.md",
    `* src/report.js:1-1 ${sHash} unspecified — default review\n` );
  fWrite( sPathReview,
    `* src/report.js:1-1 ${sHash} missing-test — configured review\n` );
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [],
    avsTextForPath: new Map([[ "src/report.js", sSource ]]),
    aSuite: { root: { cPassed: 0, cFailed: 0, cSkipped: 0 } },
    aGit: { sRevision: "review-file-revision", bDirty: false },
    sTime: "2026-12-10T12:00:00.000Z"
  });
  let sReport = "";
  fzReport({
    sDirRoot,
    aConfig: aConfigRead.aConfig,
    aCoverage: aConfigRead.aConfig.aCoverage,
    runner: {},
    fWrite: ( sText ) => { sReport += sText; }
  }, aMeasurement );

  assert.match( sReport,
    new RegExp( `src/report\\.js:1-1  ${sHash} — configured review` )
  );
  assert.doesNotMatch( sReport, /default review/ );
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-y27nq4
/* {#ut-9c7m2r} */ test( "report treats a measured source region without statement links as a finding", () => {
  const sTest = [
    '/* {#ut-9c7m2s} */ test( "measured unlinked source", () => {} );', ""
  ].join( "\n" );
  fWrite( "test/unlinked.test.js", sTest );
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [{
      sSuite: "root",
      sPathTest: "test/unlinked.test.js",
      vaTest: [{
        sName: "measured unlinked source", nSourceLine: 1,
        nSourceColumn: 23, vnLineFrame: [ 1 ]
      }],
      aFile: {
        "src/report.js": { vnLine: [ 1 ], avnUnitForLine: { 1: [ 0 ]}}
      }
    }],
    avsTextForPath: new Map([[ "src/report.js", "const zAnswer = 42;\n" ]]),
    avsTextForTestFile: new Map([[ "test/unlinked.test.js", sTest ]]),
    aSuite: { root: { cPassed: 1, cFailed: 0, cSkipped: 0 } },
    aGit: { sRevision: "unlinked-source", bDirty: false },
    sTime: "2026-12-19T12:00:00.000Z"
  });
  const aConfigRead = new ConfigReader( sDirRoot ).faConfig();
  let sReport = "";
  const cExit = fzReport({
    sDirRoot,
    aConfig: aConfigRead.aConfig,
    aCoverage: aConfigRead.aConfig.aCoverage,
    runner: {},
    fWrite: ( sText ) => { sReport += sText; }
  }, aMeasurement );
  expect( cExit ).toBe( 1 );
  expect( sReport ).toContain( "(b) Covered but unspecified" );
  expect( sReport ).toMatch(
    /\(b\) Covered but unspecified \(1\):\n  src\/report\.js:1-1\n/
  );
});

// @proves s-xd7yc0
// @proves s-xk9tq1
// @proves s-y27nq4
/* {#ut-to7gyx} */ test( "report renders the supplied completed measurement without running a suite", () => {
  const sSource = fs.readFileSync( path.join( sDirRoot, "src/report.js" ), "utf8" );
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [],
    avsTextForPath: new Map([[ "src/report.js", sSource ]]),
    aSuite: { root: { cPassed: 2, cFailed: 1, cSkipped: 3 } },
    aGit: { sRevision: "last-completed-revision", bDirty: true },
    sTime: "2026-12-09T12:34:56.000Z"
  });
  const aConfigRead = new ConfigReader( sDirRoot ).faConfig();
  assert.strictEqual( aConfigRead.sProblem, null );
  const sReview = "* src/report.js:1-1 0000000 exempt — generated code\n";
  fWrite( "spec-coverage-review.md", sReview );
  let sReport = "";
  const aRunner = {
    fbCommand(){ throw new Error( "report must not run a command" ); },
    faRunSuite(){ throw new Error( "report must not run a suite" ); },
    ftGit(){ throw new Error( "report must not read Git" ); }
  };
  const zResult = fzReport({
    sDirRoot,
    aConfig: aConfigRead.aConfig,
    aCoverage: aConfigRead.aConfig.aCoverage,
    runner: aRunner,
    fWrite: ( sText ) => { sReport += sText; }
  }, aMeasurement );

  assert.strictEqual( zResult, 1 );
  assert.match( sReport, /revision: last-completed-revision  dirty: yes  measured: 2026-12-09T12:34:56\.000Z/ );
  assert.match( sReport, /root suite: 2 passed, 1 failed, 3 skipped/ );
  assert.match( sReport, /\(a\) Uncovered/ );
  assert.match( sReport, /\(b\) Covered but unspecified/ );
  assert.match( sReport, /\(c\) Review file problems/ );
  assert.match( sReport,
    /spec-coverage-review\.md:1 .*exempt — generated code  \(malformed\)/
  );
  assert.match( sReport, /src\/report\.js:1-1/ );
  assert.strictEqual(
    fs.readFileSync( path.join( sDirRoot, "spec-coverage-review.md" ), "utf8" ),
    sReview
  );
  assert.match( sReport, /\(d\) Unmeasured execution/ );
  assert.deepStrictEqual(
    JSON.parse( fs.readFileSync(
      path.join( sDirRoot, "tmp/spec-coverage/map.json" ), "utf8"
    )).sRevision,
    "last-completed-revision"
  );
});
