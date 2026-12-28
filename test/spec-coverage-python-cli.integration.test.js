"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faModel } = require( "../modules/project-index/scripts/relationship-index.js" );
const { fvaTestIdentityBad } = require(
  "../modules/project-index/scripts/test-identity-analysis.js"
);
const { fsPathMeasurement } = require(
  "../modules/concord-core/scripts/spec-coverage-measure.js"
);

const sPython = process.env.PYTHON || path.join(
  __dirname, "..", "tmp", "python-coverage-venv", "bin", "python"
);
const aPythonCheck = fs.existsSync( sPython ) ? spawnSync(
  sPython, [ "-c", "import pytest, coverage, pytest_cov" ], { encoding: "utf8" }
) : { status: 1 };
const sDirConcord = path.join( __dirname, ".." );
const sPathConcord = path.join( sDirConcord, "bin", "concord" );
const asDirFixture = [];

const fWriteFixture = ( sDirRoot, sTestText ) => {
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "src", "__init__.py" ), "" );
  fs.writeFileSync( path.join( sDirRoot, "src", "calc.py" ), [
    "def answer():",
    "    return 42",
    ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirRoot, "test", "__init__.py" ), "" );
  fs.writeFileSync( path.join( sDirRoot, "test", "test_calc.py" ), sTestText );
  fs.writeFileSync( path.join( sDirRoot, "concord.json" ), JSON.stringify({
    name: "pytest coverage CLI regression",
    suites: [{ name: "root", directories: [ "test" ] }],
    test_directories: [ "test" ],
    languages: [ "python" ],
    read_directories: [ "." ],
    ignored_directories: [ ".git", "node_modules", "tmp", "dist", "coverage" ],
    record_file: "test/interactive-passes.jsonl",
    coverage: {
      commands_before: [], source_directories: [ "src" ],
      review_file: "coverage-review.md",
      runs: [{ name: "root", directory: "test", runner: "pytest" }]
    }
  }, null, 2 ));
};

const faCoverageRun = ( sDirRoot ) => spawnSync(
  process.execPath, [ sPathConcord, "spec-coverage" ], {
    cwd: sDirRoot,
    encoding: "utf8",
    env: { ...process.env, PYTHON: sPython },
    maxBuffer: 16 * 1024 * 1024
  }
);

afterAll(() => {
  asDirFixture.forEach(( sDirRoot ) => (
    fs.rmSync( sDirRoot, { recursive: true, force: true })
  ));
});

jest.setTimeout( 120000 );

// @proves s-qx8v2t
// @proves s-qx8v2u
// @proves s-qx8v2v
// @proves s-pycol1
// @proves s-qx8v2u
/* {#it-pycli1} */ test( "top-level test imports do not make collection-only module lines an incomplete run", () => {
  if( aPythonCheck.status !== 0 ){
    console.warn( "Python pytest integration skipped: pytest, coverage.py, and pytest-cov are unavailable" );
    return;
  }
  const sDirRoot = fs.mkdtempSync( path.join( sDirConcord, "tmp/pytest-cli-a-" ));
  asDirFixture.push( sDirRoot );
  fWriteFixture( sDirRoot, [
    "from src.calc import answer",
    "",
    "# {#ut-a1b2c3}",
    "def test_answer():",
    "    assert answer() == 42",
    ""
  ].join( "\n" ));

  const aRun = faCoverageRun( sDirRoot );

  expect( aRun.stdout + aRun.stderr ).not.toContain( "suite did not run to completion" );
  expect( fs.existsSync( fsPathMeasurement( sDirRoot ))).toBe( true );
  fs.rmSync( sDirRoot, { recursive: true, force: true });
});

// @proves s-qx8v2u
// @proves s-qx8v2v
// @proves s-pycol2
// @proves s-pycv05
// @proves s-pycov2
/* {#it-pycli2} */ test( "the public coverage command maps ordinary, unittest, and decorated Python declarations", () => {
  if( aPythonCheck.status !== 0 ){
    console.warn( "Python pytest integration skipped: pytest, coverage.py, and pytest-cov are unavailable" );
    return;
  }
  const sDirRoot = fs.mkdtempSync( path.join( sDirConcord, "tmp/pytest-cli-b-" ));
  asDirFixture.push( sDirRoot );
  const sText = [
    "import unittest",
    "import pytest",
    "",
    "# {#ut-a1b2c4}",
    "def test_ordinary():",
    "    from src.calc import answer",
    "    assert answer() == 42",
    "",
    "class TestCalc(unittest.TestCase):",
    "    # {#ut-a1b2c5}",
    "    def test_case_method(self):",
    "        from src.calc import answer",
    "        self.assertEqual(answer(), 42)",
    "",
    "# {#ut-a1b2c6}",
    "@pytest.mark.parametrize('value', [42])",
    "def test_decorated(value):",
    "    from src.calc import answer",
    "    assert answer() == value",
    ""
  ].join( "\n" );
  fWriteFixture( sDirRoot, sText );

  const aPriorPython = process.env.PYTHON;
  process.env.PYTHON = sPython;
  let aModel;
  try{
    aModel = faModel({ vaSpec: [], vaTest: [{
      sPath: "test/test_calc.py", sText
    }]});
  } finally {
    if( aPriorPython === undefined ){ delete process.env.PYTHON;}
    else { process.env.PYTHON = aPriorPython;}
  }
  const vaCall = aModel.vaTestParsed[ 0 ].vaCall.filter(( a ) => a.sKind === "test");
  expect( fvaTestIdentityBad( aModel )).toEqual([]);
  expect( vaCall.map(( a ) => a.sUnitId )).toEqual([
    "ut-a1b2c4", "ut-a1b2c5", "ut-a1b2c6"
  ]);
  expect( vaCall.map(( a ) => a.nLine + 1 )).toEqual([ 5, 11, 17 ]);

  const aRun = faCoverageRun( sDirRoot );

  expect( aRun.stdout + aRun.stderr ).not.toContain( "suite did not run to completion" );
  expect( fs.existsSync( fsPathMeasurement( sDirRoot ))).toBe( true );
  fs.rmSync( sDirRoot, { recursive: true, force: true });
});

// @proves s-pycov2
/* {#it-pycov3} */ test( "failed Python attribution reports partial coverage and preserves the completed measurement", () => {
  if( aPythonCheck.status !== 0 ){
    console.warn( "Python pytest integration skipped: pytest, coverage.py, and pytest-cov are unavailable" );
    return;
  }
  const sDirRoot = fs.mkdtempSync( path.join( sDirConcord, "tmp/pytest-cli-partial-" ));
  asDirFixture.push( sDirRoot );
  fWriteFixture( sDirRoot, [
    "from src.calc import answer",
    "",
    "# {#ut-a1b2c7}",
    "def test_answer():",
    "    assert answer() == 42",
    ""
  ].join( "\n" ));
  const aComplete = faCoverageRun( sDirRoot );
  expect( fs.existsSync( fsPathMeasurement( sDirRoot ))).toBe( true );
  const sMeasurement = fs.readFileSync( fsPathMeasurement( sDirRoot ), "utf8" );

  fWriteFixture( sDirRoot, [
    "from src.calc import answer",
    "",
    "# {#ut-a1b2c7}",
    "def test_answer():",
    "    assert answer() == 41",
    ""
  ].join( "\n" ));
  const aPartial = faCoverageRun( sDirRoot );
  expect( aPartial.status ).not.toBe( 0 );
  const sPartialOutput = aPartial.stdout + aPartial.stderr;
  expect( sPartialOutput ).toContain( "partial current-run coverage" );
  expect( sPartialOutput ).toContain( "source file(s)" );
  expect( sPartialOutput ).toContain( "1 failed" );
  expect( fs.readFileSync( fsPathMeasurement( sDirRoot ), "utf8" )).toBe( sMeasurement );
  fs.rmSync( sDirRoot, { recursive: true, force: true });
});
