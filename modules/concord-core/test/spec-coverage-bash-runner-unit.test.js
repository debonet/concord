"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { SuiteRunner, fvaRecordForRun } = require(
  "../scripts/spec-coverage-measure.js"
);

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-bash-runner-unit-" )
);
const sDirRun = path.join( sDirRoot, "tmp", "spec-coverage", "run", "bash" );

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-tn2pd8
// @proves s-1cabsl
// @proves s-ghfwp5
// @proves s-vt8d3r
/* {#ut-zro9zn} */ test( "faRunBash records traced scripts, continues after failures, and rejects empty suites", () => {
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fs.mkdirSync( sDirRun, { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "src", "main.sh" ), "echo covered\n" );
  fs.writeFileSync( path.join( sDirRoot, "concord.json" ), JSON.stringify({
    name: "Bash runner unit fixture",
    suites: [{ name: "bash", directories: [ "test" ] }],
    languages: [ "bash" ],
    read_directories: [ "." ],
    ignored_directories: [ ".git", "node_modules", "tmp" ],
    record_file: "test/passes.jsonl",
    coverage: {
      runs: [{ name: "bash", directory: "test", runner: "bash" }],
      commands_before: [],
      source_directories: [ "src" ],
      review_file: "spec-coverage-review.md"
    }
  }, null, 2 ));
  fs.writeFileSync(
    path.join( sDirRoot, "test", "one.test.sh" ), "source ../src/main.sh\n"
  );

  const runner = new SuiteRunner( sDirRoot, () => {} );
  const aPass = runner.faRunBash({
    sSuite: "bash", sDirRel: "test", sRunner: "bash"
  }, sDirRun );
  expect( aPass.aSummary ).toMatchObject({ cPassed: 1, cFailed: 0 });
  const aPassRecord = fvaRecordForRun( sDirRun, sDirRoot )[ 0 ];
  expect( aPassRecord.aFile[ "src/main.sh" ].vnLine ).toContain( 1 );
  expect( aPassRecord.nElapsedMs ).toEqual( expect.any( Number ));
  expect( aPassRecord.nElapsedMs ).toBeGreaterThanOrEqual( 0 );

  fs.writeFileSync( path.join( sDirRoot, "test", "two.test.sh" ), "exit 4\n" );
  const aMixed = runner.faRunBash({
    sSuite: "bash", sDirRel: "test", sRunner: "bash"
  }, sDirRun );
  expect( aMixed.aSummary ).toMatchObject({ cPassed: 1, cFailed: 1 });
  expect( fvaRecordForRun( sDirRun, sDirRoot )).toHaveLength( 2 );

  fs.rmSync( sDirRun, { recursive: true, force: true });
  fs.mkdirSync( sDirRun, { recursive: true });
  const aSelected = runner.faRunBash({
    sSuite: "bash", sDirRel: "test", sRunner: "bash"
  }, sDirRun, [ "test/two.test.sh" ]);
  expect( aSelected.aSummary ).toMatchObject({ cPassed: 0, cFailed: 1 });
  expect( fvaRecordForRun( sDirRun, sDirRoot )).toHaveLength( 1 );

  fs.mkdirSync( path.join( sDirRoot, "empty" ), { recursive: true });
  const aEmpty = runner.faRunBash({
    sSuite: "empty", sDirRel: "empty", sRunner: "bash"
  }, sDirRun );
  expect( aEmpty.aSummary ).toMatchObject({
    cPassed: 0,
    cFailed: 0,
    cSuiteRuntimeError: 1,
    vsPathSuiteError: [ path.join( sDirRoot, "empty" ) ]
  });
  const aMissing = runner.faRunBash({
    sSuite: "missing", sDirRel: "does-not-exist", sRunner: "bash"
  }, sDirRun );
  expect( aMissing.aSummary ).toMatchObject({
    cPassed: 0, cFailed: 0, cSuiteRuntimeError: 1
  });
});
