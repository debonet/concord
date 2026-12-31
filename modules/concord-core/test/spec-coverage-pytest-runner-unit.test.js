"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  faRunPytestSuite, faRecords, faVersions, fsPrerequisiteProblem
} = require(
  "../scripts/spec-coverage-pytest-runner.js"
);
const { faRunSuite } = require( "../scripts/spec-coverage-suite-dispatch.js" );
const { fsPathRecord, sFileSummary } = require(
  "../scripts/spec-coverage-collect.js"
);

const sDirRoot = path.join(
  __dirname, "..", "tmp", "coverage-pytest-runner-unit-" + process.pid
);
const sDirRun = path.join( sDirRoot, "tmp", "run", "python" );
const aSuite = { sSuite: "python", sDirRel: "test", sRunner: "pytest" };
const aVersions = {
  python: [ 3, 12, 0 ], pytest: "8.3.4", coverage: "7.6.1", pytest_cov: "6.0.0"
};

// @proves s-qx8v2t
/* {#ut-tqqenx} */ test( "malformed and unsupported Python version metadata is rejected", () => {
  expect( faVersions( sDirRoot, () => ({ status: 0, stdout: "not-json" })) )
    .toBe( null );
  expect( fsPrerequisiteProblem({ python: null })).toContain( "could not inspect" );
  expect( fsPrerequisiteProblem({ ...aVersions, python: [ 3, 8, 10 ] }))
    .toContain( "Python 3.9 or newer" );
});

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.mkdirSync( sDirRun, { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "src", "mod.py" ), "def answer():\n    return 42\n" );
  fs.writeFileSync( path.join( sDirRoot, "test", "test_sample.py" ), [
    "@pytest.mark.parametrize('value', ['a|b'])",
    "def test_answer(value): pass",
    "def test_one(): pass",
    "def test_two(): pass",
    ""
  ].join( "\n" ));
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

const fSpawnFor = ({ vsContext = [ "test/test_sample.py::test_answer[a|b]|run" ],
  aCoverage = null, sPathTest = "test/test_sample.py", bFail = false } = {}) => ( sCommand, vsArg, aOptions ) => {
  if( vsArg[ 0 ] === "-c" ){
    return { status: 0, stdout: JSON.stringify( aVersions ), stderr: "" };
  }
  if( vsArg[ 0 ] === "-m" && vsArg[ 1 ] === "pytest" ){
    expect( aOptions.env.COVERAGE_FILE ).toBe( path.join( sDirRun, ".coverage" ));
    fs.writeFileSync( aOptions.env.CONCORD_PYTEST_COVERAGE_ITEMS, JSON.stringify({
      items: {
        "test/test_sample.py::test_answer[a|b]": {
          path: sPathTest, line: 2
        }
      },
      status: { "test/test_sample.py::test_answer[a|b]": bFail ? "failed" : "passed" },
      durations: { [ sPathTest ]: 250.5 },
      exitstatus: bFail ? 1 : 0
    }));
    return { status: bFail ? 1 : 0, stdout: "", stderr: "" };
  }
  if( vsArg[ 0 ] === "-m" && vsArg[ 1 ] === "coverage" ){
    expect( aOptions.env.COVERAGE_FILE ).toBe( path.join( sDirRun, ".coverage" ));
    const sPathOutput = vsArg[ vsArg.indexOf( "-o" ) + 1 ];
    fs.writeFileSync( sPathOutput, JSON.stringify({ files: {
      "src/mod.py": {
        executed_lines: aCoverage?.executed_lines || [ 1 ],
        contexts: aCoverage?.contexts || { "1": vsContext }
      }
    }}));
    return { status: 0, stdout: "", stderr: "" };
  }
  throw new Error( "Unexpected subprocess: " + sCommand + " " + vsArg.join( " " ));
};

// @proves s-qx8v2t
// @proves s-qx8v2u
// @proves s-qx8v2v
// @proves s-vt8d3r
/* {#ut-py7cov} */ test( "pytest coverage maps item contexts and keeps its data under the run directory", () => {
  const aRun = faRunPytestSuite({
    aSuite, sDirRoot, sDirRun, fxSpawnSync: fSpawnFor(), vsDirSource: [ "src" ]
  });

  expect( aRun.xStatus ).toBe( 0 );
  expect( aRun.aSummary ).toMatchObject({ cPassed: 1, cFailed: 0 });
  expect( fs.existsSync( path.join( sDirRoot, ".coverage" ))).toBe( false );
  const aRecord = JSON.parse( fs.readFileSync( fsPathRecord(
    sDirRun, path.join( sDirRoot, "test", "test_sample.py" )
  ), "utf8" ));
  expect( aRecord.nElapsedMs ).toBe( 250.5 );
  expect( aRecord.vaTest[ 0 ]).toMatchObject({
    sName: "test/test_sample.py::test_answer[a|b]", nSourceLine: 2
  });
  expect( aRecord.aFile[ "src/mod.py" ].avnUnitForLine[ 1 ]).toEqual([ 0 ]);
  expect( JSON.parse( fs.readFileSync( path.join( sDirRun, sFileSummary ), "utf8" )) )
    .toMatchObject({ cPassed: 1, cFailed: 0 });
});

// @proves s-qx8v2v
// @proves s-pycol1
/* {#ut-py7co5} */ test( "collection-time module execution with an empty context does not invalidate test attribution", () => {
  const sNodeId = "test/test_sample.py::test_answer[a|b]";
  for( const [ vsContext, vnLineExpected ] of [
    [ [], [ 2 ] ],
    [ [ "" ], [ 2 ] ],
    [ [ "", sNodeId + "|run" ], [ 1, 2 ] ]
  ]){
    const aRun = faRunPytestSuite({
      aSuite, sDirRoot, sDirRun,
      fxSpawnSync: fSpawnFor({ aCoverage: {
        executed_lines: [ 1, 2 ],
        contexts: {
          "1": vsContext,
          "2": [ sNodeId + "|run" ]
        }
      }}),
      vsDirSource: [ "src" ]
    });

    expect( aRun.xStatus ).toBe( 0 );
    const aRecord = JSON.parse( fs.readFileSync( fsPathRecord(
      sDirRun, path.join( sDirRoot, "test", "test_sample.py" )
    ), "utf8" ));
    expect( aRecord.aFile[ "src/mod.py" ].vnLine ).toEqual( vnLineExpected );
    if( vnLineExpected.includes( 1 )){
      expect( aRecord.aFile[ "src/mod.py" ].avnUnitForLine[ 1 ]).toEqual([ 0 ]);
    }
    expect( aRecord.aFile[ "src/mod.py" ].avnUnitForLine[ 2 ]).toEqual([ 0 ]);
  }
});

// @proves s-qx8v2t
// @proves s-qx8v2x
/* {#ut-py7co1} */ test( "missing pytest prerequisites fail without replacing a previous record", () => {
  const sPathRecord = fsPathRecord( sDirRun, path.join( sDirRoot, "test", "test_sample.py" ));
  fs.writeFileSync( sPathRecord, "previous-complete-record" );
  const fxSpawnSync = () => ({
    status: 0,
    stdout: JSON.stringify({ ...aVersions, pytest_cov: null }),
    stderr: ""
  });

  const aRun = faRunPytestSuite({ aSuite, sDirRoot, sDirRun, fxSpawnSync });

  expect( aRun.xStatus ).not.toBe( 0 );
  expect( aRun.sProblem ).toContain( "pytest-cov 4.1 or newer is required" );
  expect( fs.readFileSync( sPathRecord, "utf8" )).toBe( "previous-complete-record" );
});

// @proves s-qx8v2v
// @proves s-pycol2
// @proves s-qx8v2x
/* {#ut-py7co2} */ test( "unmatched runtime contexts fail the suite and preserve its prior record", () => {
  const sPathRecord = fsPathRecord( sDirRun, path.join( sDirRoot, "test", "test_sample.py" ));
  fs.writeFileSync( sPathRecord, "previous-complete-record" );
  const aRun = faRunPytestSuite({
    aSuite, sDirRoot, sDirRun,
    fxSpawnSync: fSpawnFor({ vsContext: [ "not-a-collected-node|run" ] }),
    vsDirSource: [ "src" ]
  });

  expect( aRun.xStatus ).not.toBe( 0 );
  expect( aRun.sProblem ).toContain( "no collected pytest item context" );
  expect( fs.readFileSync( sPathRecord, "utf8" )).toBe( "previous-complete-record" );
});

// @proves s-pycol2
/* {#ut-py7co6} */ test( "an unreadable collected test file makes pytest attribution incomplete", () => {
  const sPathRecord = fsPathRecord(
    sDirRun, path.join( sDirRoot, "test", "missing_sample.py" )
  );
  fs.writeFileSync( sPathRecord, "previous-complete-record" );
  const aRun = faRunPytestSuite({
    aSuite, sDirRoot, sDirRun,
    fxSpawnSync: fSpawnFor({ sPathTest: "test/missing_sample.py" }),
    vsDirSource: [ "src" ]
  });

  expect( aRun.xStatus ).not.toBe( 0 );
  expect( aRun.sProblem ).toContain(
    "a collected pytest item cannot map to one test-unit source location"
  );
  expect( fs.readFileSync( sPathRecord, "utf8" )).toBe( "previous-complete-record" );
});

/* {#ut-py7co4} */ test( "a pytest assertion failure is reported as a failed test", () => {
  const aRun = faRunPytestSuite({
    aSuite, sDirRoot, sDirRun,
    fxSpawnSync: fSpawnFor({ bFail: true }), vsDirSource: [ "src" ]
  });

  expect( aRun.xStatus ).toBe( 1 );
  expect( aRun.aSummary ).toMatchObject({
    cPassed: 0, cFailed: 1, cSuiteRuntimeError: 0
  });
});

// @proves s-qx8v2u
/* {#ut-py7co3} */ test( "suite dispatch routes a pytest runner without invoking Jest", () => {
  const aExpected = { xStatus: 0, aSummary: { cPassed: 1 } };
  const faRunPytest = jest.fn(() => aExpected );
  const faRunBash = jest.fn(() => { throw new Error( "Bash should not run" ); });

  const aResult = faRunSuite({
    aSuite, sDirRoot, sDirRun, fWriteErr: () => {},
    faConfigRead: () => ({}), faRunBash, faRunPytest
  });

  expect( aResult ).toBe( aExpected );
  expect( faRunPytest ).toHaveBeenCalledWith( aSuite, sDirRun, null );
});

// @proves s-qx8v2v
// @proves s-pycol2
/* {#ut-d6let5} */ test( "missing line contexts and item statuses are marked incomplete", () => {
  const aRun = faRecords({
    sDirRoot, aSuite,
    aCollected: {
      items: {
        "test/test_sample.py::test_one": { path: "test/test_sample.py", line: 3 },
        "test/test_sample.py::test_two": { path: "test/test_sample.py", line: 4 }
      },
      status: { "test/test_sample.py::test_one": "passed" }
    },
    aCoverage: { files: { "src/mod.py": {
      executed_lines: [ 1, 2 ], contexts: { "1": [ "test/test_sample.py::test_one|run" ] }
    }}},
    vsDirSource: [ "src" ]
  });

  expect( aRun.vsUnmeasured ).toContainEqual(expect.objectContaining({
    sPath: "src/mod.py", nLine: 2
  }));
  expect( aRun.vaRecord[ 0 ].vaTest[ 1 ].bAttributionIncomplete ).toBe( true );
});

// @proves s-qx8v2u
/* {#ut-cvsb0b} */ test( "pytest runs default source discovery and selected test files", () => {
  const vaCall = [];
  const fxSpawnSync = ( ...vaArg ) => {
    vaCall.push( vaArg );
    return fSpawnFor()( ...vaArg );
  };
  const aRun = faRunPytestSuite({
    aSuite, sDirRoot, sDirRun, fxSpawnSync,
    vsDirSource: [], vsTestFile: [ "test/test_sample.py" ]
  });
  const aPytestCall = vaCall.find(( a ) => a[ 1 ][ 1 ] === "pytest" );
  expect( aRun.xStatus ).toBe( 0 );
  expect( aPytestCall[ 1 ]).toContain( "--cov" );
  expect( aPytestCall[ 1 ]).toContain( path.join( sDirRoot, "test/test_sample.py" ));
});

// @proves s-pycol2
// @proves s-qx8v2x
/* {#ut-4pdm6y} */ test.each([
  [ "pytest spawn failure", "spawn", "pytest could not complete" ],
  [ "missing item data", "missing-items", "did not produce collected-item attribution" ],
  [ "invalid item data", "invalid-items", "item attribution data is invalid" ],
  [ "coverage command failure", "coverage-failure", "did not produce per-test context data" ],
  [ "invalid coverage data", "invalid-coverage", "context data is invalid" ]
]) ( "incomplete pytest artifacts fail closed: %s", ( _sTitle, sMode, sReason ) => {
  const fxSpawnSync = ( sCommand, vsArg, aOptions ) => {
    if( vsArg[ 0 ] === "-c" ){
      return { status: 0, stdout: JSON.stringify( aVersions ), stderr: "" };
    }
    if( vsArg[ 0 ] === "-m" && vsArg[ 1 ] === "pytest" ){
      if( sMode === "spawn" ){
        return { status: null, error: new Error( "cannot spawn pytest" ) };
      }
      if( sMode === "missing-items" ){ return { status: 0, stdout: "", stderr: "" };}
      fs.writeFileSync( aOptions.env.CONCORD_PYTEST_COVERAGE_ITEMS,
        sMode === "invalid-items" ? "{" : JSON.stringify({
          items: { "test/test_sample.py::test_answer[a|b]": {
            path: "test/test_sample.py", line: 4
          }},
          status: { "test/test_sample.py::test_answer[a|b]": "passed" },
          exitstatus: 0
        })
      );
      return { status: 0, stdout: "", stderr: "" };
    }
    if( vsArg[ 0 ] === "-m" && vsArg[ 1 ] === "coverage" ){
      if( sMode === "coverage-failure" ){
        return { status: 1, stdout: "", stderr: "failed" };
      }
      const sPathOutput = vsArg[ vsArg.indexOf( "-o" ) + 1 ];
      fs.writeFileSync( sPathOutput, sMode === "invalid-coverage" ? "{" : JSON.stringify({ files: {} }));
      return { status: 0, stdout: "", stderr: "" };
    }
    throw new Error( "Unexpected subprocess: " + sCommand + " " + vsArg.join( " " ));
  };
  const aRun = faRunPytestSuite({ aSuite, sDirRoot, sDirRun, fxSpawnSync });
  expect( aRun.xStatus ).not.toBe( 0 );
  expect( aRun.sProblem ).toContain( sReason );
});
