// @spec specs/spec-coverage.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  SuiteRunner
} = require( "../scripts/spec-coverage-measure.js" );
const { fvnLineExecutable } = require( "../scripts/spec-coverage-measure.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "coverage-bash-unit-" )
);
const sDirRun = path.join( sDirFixture, "tmp", "spec-coverage", "run", "bash" );
const sPathSource = path.join( sDirFixture, "src", "main.sh" );
const sPathTest = path.join( sDirFixture, "test", "run.test.sh" );
const sPathConfig = path.join( sDirFixture, "concord.json" );
const sTextSource = [
  "run_it() {",
  "  echo covered",
  "  if false; then",
  "    echo uncovered",
  "  fi",
  "}",
  "run_it",
  ""
].join( "\n" );

beforeAll(() => {
  fs.mkdirSync( path.dirname( sPathSource ), { recursive: true });
  fs.mkdirSync( path.dirname( sPathTest ), { recursive: true });
  fs.mkdirSync( sDirRun, { recursive: true });
  fs.writeFileSync( sPathSource, sTextSource );
  fs.writeFileSync( path.join( sDirFixture, "src", "child.sh" ), "echo child\n" );
  fs.writeFileSync( sPathTest, [
    "#!/usr/bin/env bash",
    "source ../src/main.sh",
    "run_it",
    ""
  ].join( "\n" ));
  fs.writeFileSync( sPathConfig, JSON.stringify({
    name: "Bash coverage fixture",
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
});

// @proves s-qqyciz
/* {#ut-grxwh8} */ test( "Bash source coverage includes executable but untraced commands", () => {
  expect( fvnLineExecutable([
    "# comment",
    "if",
    "  echo traced",
    "  echo untraced",
    "fi",
    ""
  ].join( "\n" ), "src/example.sh" )).toEqual([ 3, 4 ]);
});

// @proves s-1cabsl
/* {#ut-dyyqf7} */ test( "Bash coverage records a runner spawn failure as a suite runtime error", () => {
  const runner = new SuiteRunner( sDirFixture, () => {}, () => ({
    status: null,
    error: new Error( "Bash runner could not start" ),
    stdout: "",
    stderr: ""
  }));
  const aRun = runner.faRunSuite({
    sSuite: "bash", sDirRel: "test", sRunner: "bash"
  }, sDirRun );
  expect( aRun.aSummary ).toMatchObject({
    cFailed: 1, cSuiteRuntimeError: 1,
    vsPathSuiteError: [ sPathTest ]
  });
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));
