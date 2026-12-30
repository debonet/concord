"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const vm = require( "vm" );
const { execFileSync } = require( "child_process" );
const { spawnSync } = require( "child_process" );
const {
  fsDigest, fsConfigInput, faEnvironmentForTests, faPlanIncremental, faRecordsMerge,
  faSuiteSummaries, fConfigFiles,
  fWriteIncrementalState, faIncrementalStateRead
} = require( "../scripts/incremental-test-state.js" );
const {
  fzMain, fvaRootsForConfig, fzSaveTestCheckpoint
} = require( "../scripts/incremental-test-command.js" );
const { fzMain: fzCoverageMain } = require( "../scripts/spec-coverage.js" );
const { fsPathMeasurement } = require( "../scripts/spec-coverage-measure.js" );
const {
  faCurrentRunState, faTestUnitsFromModel, faTestSpecsFromModel,
  faExecutableIdentity, faSuiteInputs
} = require( "../scripts/incremental-test-state.js" );
const { faDispatchPlan, asCommands, fsBinaryForCommand } = require(
  "../scripts/concord-command-dispatch.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );
const { fWriteIncrementalRunReport } = require(
  "../scripts/incremental-test-state.js"
);

const fGit = ( sRoot, ...vsArg ) => execFileSync( "git", vsArg, {
  cwd: sRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "ignore" ]
}).trim();
const fWrite = ( sRoot, sPath, sText ) => {
  const sAbsolute = path.join( sRoot, sPath );
  fs.mkdirSync( path.dirname( sAbsolute ), { recursive: true });
  fs.writeFileSync( sAbsolute, sText );
};

// @proves s-ezs63s
/* {#ut-5ee9xs} */ test( "normalizes package and lockfile root-version-only changes", () => {
  const sPackageA = JSON.stringify({ name: "example", version: "1.0.0",
    scripts: { test: "concord test" }});
  const sPackageB = JSON.stringify({ name: "example", version: "1.0.1",
    scripts: { test: "concord test" }});
  assert.equal( fsConfigInput( "package.json", sPackageA ),
    fsConfigInput( "package.json", sPackageB ));
  const sLockA = JSON.stringify({ version: "1.0.0", packages: {
    "": { version: "1.0.0" }, "node_modules/jest": { version: "30.0.0" }
  }});
  const sLockB = JSON.stringify({ version: "1.0.1", packages: {
    "": { version: "1.0.1" }, "node_modules/jest": { version: "30.0.0" }
  }});
  assert.equal( fsConfigInput( "package-lock.json", sLockA ),
    fsConfigInput( "package-lock.json", sLockB ));
  assert.equal( fsConfigInput( "package.json", "{ broken" ), "{ broken" );
});

let sRoot;
let aBaseline;
let aCurrent;
let sRevision;

beforeEach(() => {
  sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-incremental-test-" ));
  fWrite( sRoot, "src/shared.js", "exports.value = 1;\n" );
  fWrite( sRoot, "src/leaf.js", "require( './shared' );\n" );
  fWrite( sRoot, "test/one.test.js", "test( 'one', () => {} );\n" );
  fWrite( sRoot, "test/two.test.js", "test( 'two', () => {} );\n" );
  fWrite( sRoot, "specs/one.md", "{#s-aaaaaa} Requirement.\n" );
  fGit( sRoot, "init", "-q" );
  fGit( sRoot, "config", "user.name", "Concord Test" );
  fGit( sRoot, "config", "user.email", "concord-test@example.invalid" );
  fGit( sRoot, "add", "." );
  fGit( sRoot, "commit", "-qm", "baseline" );
  sRevision = fGit( sRoot, "rev-parse", "HEAD" );
  const aFile = {
    "specs/one.md": { sKind: "spec", sHash: fsDigest( "{#s-aaaaaa} Requirement.\n" ) },
    "src/shared.js": { sKind: "source", sHash: fsDigest( "exports.value = 1;\n" ) },
    "src/leaf.js": { sKind: "source", sHash: fsDigest( "require( './shared' );\n" ) },
    "test/one.test.js": { sKind: "test", sHash: fsDigest( "test( 'one', () => {} );\n" ) },
    "test/two.test.js": { sKind: "test", sHash: fsDigest( "test( 'two', () => {} );\n" ) }
  };
  const aTestUnits = {
    "test/one.test.js": [{ sId: "ut-aaaaaa", sKind: "unit" }],
    "test/two.test.js": [{ sId: "it-bbbbbb", sKind: "integration" }]
  };
  const aReachable = {
    "test/one.test.js": [ "src/leaf.js", "src/shared.js", "test/one.test.js" ],
    "test/two.test.js": [ "test/two.test.js" ]
  };
  const aTagPath = {
    "#ut-aaaaaa": "test/one.test.js",
    "#it-bbbbbb": "test/two.test.js",
    "#s-aaaaaa": "specs/one.md"
  };
  const aTestSpecs = {
    "test/one.test.js": [ "#s-aaaaaa" ],
    "test/two.test.js": []
  };
  const aTestParse = {
    "test/one.test.js": [{ sId: "ut-aaaaaa", sKind: "unit",
      sName: "one", sBody: "test one", nFirstLine: 1, nLastLine: 1 }],
    "test/two.test.js": [{ sId: "it-bbbbbb", sKind: "integration",
      sName: "two", sBody: "test two", nFirstLine: 1, nLastLine: 1 }]
  };
  const aTestMapping = {
    "test/one.test.js": [{ sId: "ut-aaaaaa", vaSpec: [ "#s-aaaaaa" ],
      vaImplementation: [ "#im-aaaaaa" ], sModule: "module-one" }],
    "test/two.test.js": [{ sId: "it-bbbbbb", vaSpec: [],
      vaImplementation: [], sModule: null }]
  };
  const aSuiteInput = { root: {
    sDirectory: ".",
    aEnvironment: { CI: "1", PATH: "/old/bin" },
    sRunner: "jest",
    aTool: { sCommand: "node", sPath: "/usr/bin/node", sHash: "node-a",
      sVersion: "v22" }, aJest: { sPath: "/project/node_modules/jest/package.json",
      sHash: "jest-a", sVersion: "30.0.0" }, vaUnexamined: []
  }};
  const vaRecord = [
    { sSuite: "root", sPathTest: "test/one.test.js", vaUnmeasured: [],
      aFile: { "src/shared.js": { vnLine: [ 1 ]}} },
    { sSuite: "root", sPathTest: "test/two.test.js", vaUnmeasured: [],
      aFile: { "test/two.test.js": { vnLine: [ 1 ]}} }
  ];
  aBaseline = { nSchema: 1, bComplete: true, vaRecord,
    aMeasurement: { nSchema: 1, vaUnit: [], vaRegion: [], aFile: {} },
    aState: { sRevision, aGitInput: {}, aFile: { ...aFile }, sContract: "contract-a",
      aContract: { aUnexamined: [], sParser: "parser-a",
        sEnvironment: "environment-a", aEnvironment: { CI: "1", PATH: "/old/bin" },
        aSuiteInput }, aTestUnits, aReachable, aTagPath, aTestSpecs,
      aTestParse, aTestMapping, nTestEvidenceSchema: 2 }
  };
  aCurrent = { sProblem: null, sRevision, aGitInput: {}, aFile: { ...aFile },
    sContract: "contract-a", aContract: { aUnexamined: [], sParser: "parser-a",
      sEnvironment: "environment-a", aEnvironment: { CI: "1", PATH: "/old/bin" },
      aSuiteInput },
    aTestUnits, aReachable, aTagPath, aTestSpecs, aTestParse, aTestMapping,
    nTestEvidenceSchema: 2, vaPathSensitiveTestPath: [],
    vaUnexaminedTestPath: [], vaUnexaminedSourcePath: [] };
});

// @proves s-84z9sn
// @proves s-xx26e1
// @proves s-z1eas9
// @proves s-6ypess
// @proves s-mmmu70
// @proves s-zeehq9
/* {#ut-j1k85o} */ test( "parser changes compare per-test execution and mapping evidence", () => {
  const aParserChanged = structuredClone( aCurrent );
  aParserChanged.aContract.sParser = "parser-b";
  let aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aParserChanged });
  assert.equal( aPlan.bFull, false );
  assert.deepStrictEqual( aPlan.vsRunTestFile, [] );
  assert.ok( aPlan.vaInvalidation.some(( sReason ) => (
    /parser fingerprint changed/u.test( sReason )
  )));

  aParserChanged.aTestParse[ "test/one.test.js" ][ 0 ].sBody = "parsed change";
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aParserChanged });
  assert.equal( aPlan.bFull, false );
  assert.deepStrictEqual( aPlan.vsRunTestFile, [ "test/one.test.js" ] );

  const aMappingChanged = structuredClone( aCurrent );
  aMappingChanged.aContract.sParser = "parser-b";
  aMappingChanged.aTestMapping[ "test/one.test.js" ][ 0 ].vaSpec = [ "#s-bbbbbb" ];
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aMappingChanged });
  assert.equal( aPlan.bFull, false );
  assert.deepStrictEqual( aPlan.vsRunTestFile, [] );
  assert.deepStrictEqual( aPlan.vaMappingChanged, [ "test/one.test.js" ] );
});

// @proves s-k1odke
// @proves s-9dmi11
// @proves s-6r8ui9
/* {#ut-q5t20i} */ test( "PATH changes compare resolved tools and expand only uncertain tests", () => {
  const aPathChanged = structuredClone( aCurrent );
  aPathChanged.aContract.sEnvironment = "environment-b";
  aPathChanged.aContract.aEnvironment.PATH = "/new/bin";
  let aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aPathChanged });
  assert.equal( aPlan.bFull, false );
  assert.deepStrictEqual( aPlan.vsRunTestFile, [] );

  aPathChanged.vaPathSensitiveTestPath = [ "test/two.test.js" ];
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aPathChanged });
  assert.deepStrictEqual( aPlan.vsRunTestFile, [ "test/two.test.js" ] );

  aPathChanged.vaPathSensitiveTestPath = [];
  aPathChanged.aContract.aSuiteInput.root.aTool.sHash = "node-b";
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aPathChanged });
  assert.equal( aPlan.bFull, true );
  assert.match( aPlan.sReason, /affected tests meet full-run threshold/u );
  assert.ok( aPlan.vaInvalidation.some(( sReason ) => (
    /runner executable changed/u.test( sReason )
  )));

  const aDeclaredEnvironment = structuredClone( aCurrent );
  aDeclaredEnvironment.aContract.aEnvironment.HOME = "/other/home";
  aDeclaredEnvironment.aContract.aSuiteInput.root.aEnvironment.HOME = "/other/home";
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aDeclaredEnvironment });
  assert.equal( aPlan.bFull, true );
  assert.match( aPlan.sReason, /affected tests meet full-run threshold/u );
  assert.ok( aPlan.vaInvalidation.some(( sReason ) => (
    /environment input changed/u.test( sReason )
  )));

  const aMissingSuite = structuredClone( aBaseline );
  delete aMissingSuite.aState.aContract.aSuiteInput.root;
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [],
    aBaseline: aMissingSuite, aCurrent });
  assert.equal( aPlan.bFull, true );
  assert.match( aPlan.sReason, /suite execution inputs are missing/u );

  const aUnresolvedSuite = structuredClone( aCurrent );
  aUnresolvedSuite.aContract.aEnvironment.PATH = "/other/bin";
  aUnresolvedSuite.aContract.aSuiteInput.root.aEnvironment.PATH = "/other/bin";
  aUnresolvedSuite.aContract.aSuiteInput.root.vaUnexamined = [ "dynamic tool" ];
  aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [], aBaseline,
    aCurrent: aUnresolvedSuite });
  assert.equal( aPlan.bFull, true );
  assert.ok( aPlan.vaInvalidation.some(( sReason ) => (
    /unresolved suite execution input/u.test( sReason )
  )));
});

// @proves s-k1odke
// @proves s-9dmi11
/* {#ut-7nd4pk} */ test( "resolved tool version and failures are recorded without an unmeasured Node child", () => {
  const aRealpath = jest.spyOn( fs, "realpathSync" )
    .mockImplementation(() => { throw new Error( "identity unavailable" ); });
  try{
    const aIdentity = faExecutableIdentity( sRoot, process.execPath );
    assert.match( aIdentity.sProblem, /identity unavailable/u );
  } finally { aRealpath.mockRestore(); }

  const aSuite = faSuiteInputs( process.cwd(), { vaRun: [
    { sName: "root", sRunner: "jest", sDirRun: "." }
  ]});
  assert.strictEqual( aSuite.root.aTool.sVersion, process.version );
  assert.strictEqual( aSuite.root.vaUnexamined.length, 0 );

  const fReadFile = fs.readFileSync;
  const aRead = jest.spyOn( fs, "readFileSync" ).mockImplementation(( ...vaArg ) => {
    if( String( vaArg[ 0 ]).endsWith( "/jest/package.json" )
      && vaArg[ 1 ] === "utf8" ){
      throw new Error( "invalid package metadata" );
    }
    return fReadFile.apply( fs, vaArg );
  });
  try{
    const aMalformedJest = faSuiteInputs( process.cwd(), { vaRun: [
      { sName: "root", sRunner: "jest", sDirRun: "." }
    ]});
    assert.strictEqual( aMalformedJest.root.aJest.sVersion, null );
  } finally { aRead.mockRestore(); }
});

// @proves s-5c73df
// @proves s-3f92e6
// @proves s-vo9wty
/* {#ut-v6q2m8} */ test( "incremental state with an unversioned measurement is not reusable", () => {
  const aLegacy = { ...aBaseline, aMeasurement: {
    vaUnit: [], vaRegion: [], aFile: {}
  }};
  assert.strictEqual( fWriteIncrementalState( sRoot, aLegacy ), true );
  assert.strictEqual( faIncrementalStateRead( sRoot ), null );
  const aLegacyEvidence = structuredClone( aBaseline );
  delete aLegacyEvidence.aState.nTestEvidenceSchema;
  delete aLegacyEvidence.aState.aTestParse;
  delete aLegacyEvidence.aState.aTestMapping;
  const aPlan = faPlanIncremental({ sDirRoot: sRoot, vsArg: [],
    aBaseline: aLegacyEvidence, aCurrent });
  assert.strictEqual( aPlan.bFull, true );
  assert.match( aPlan.sReason, /baseline lacks per-test parser/u );
});

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-pyrun5
/* {#ut-pycfg1} */ test( "pytest config fingerprinting includes pytest inputs without reading Jest config", () => {
  fWrite( sRoot, "pyproject.toml", "[tool.pytest.ini_options]\n" );
  fWrite( sRoot, "test/conftest.py", "def pytest_configure(): pass\n" );
  fWrite( sRoot, "test/nested/conftest.py", "# nested fixture\n" );
  fWrite( sRoot, "test/nested/suite/conftest.py", "# suite fixture\n" );
  fWrite( sRoot, "test/nested/suite/fixtures/data.py", "value = 1\n" );
  fWrite( sRoot, "test/jest.config.js", "module.exports = {};\n" );
  const faConfigRead = () => { throw new Error( "pytest must not read Jest config" ); };
  const vsPath = fConfigFiles( sRoot, {
    aCoverage: { vaRun: [{ sDirRun: "test/nested/suite", sRunner: "pytest" }] }
  }, { faConfigRead });

  assert.ok( vsPath.includes( "pyproject.toml" ));
  assert.ok( vsPath.includes( "test/conftest.py" ));
  assert.ok( vsPath.includes( "test/nested/conftest.py" ));
  assert.ok( !vsPath.includes( "test/jest.config.js" ));
});

// @proves s-2bk6kc
// @proves s-5c73df
// @proves s-e2x8q4
/* {#ut-r6q4z2} */ test( "saves complete test evidence with deduplicated roots and linked artifacts", () => {
  const aConfig = {
    dirs_specs: [ "spec" ], dirs_intents: [ "intent" ],
    dirs_guidance: [ "guidance" ], vsDirTest: [ "test" ],
    aCoverage: { vsDirSource: [ "src" ],
      vaRun: [{ sDirRun: "test" }, { sDirRun: "test" }] }
  };
  const aState = {
    bComplete: true,
    aConfig,
    aMeasurement: { sRevision: "revision-a" },
    aState: {
      aFile: {
        "src/a.js": { sKind: "source", sHash: "source-hash" },
        "test/a.test.js": { sKind: "test", sHash: "test-hash" }
      },
      aTagPath: {
        "#s-aaaaaa": "spec/a.md",
        "#im-bbbbbb": [ "src/a.js", "src/other.js" ]
      },
      aTestUnits: { "test/a.test.js": [{ sId: "ut-cccccc" }] }
    }
  };
  expect( fvaRootsForConfig( aConfig )).toEqual([
    "spec", "intent", "guidance", "test", "src"
  ]);
  fzSaveTestCheckpoint( sRoot, aState );
  const aSaved = require( "../scripts/successful-evidence-checkpoint.js" )
    .faCheckpointRead( sRoot, "test" );
  expect( aSaved.vaRoot ).toEqual([ "spec", "intent", "guidance", "test", "src" ]);
  expect( aSaved.vaInput.map(( a ) => a.sPath )).toEqual([
    "src/a.js", "test/a.test.js"
  ]);
  expect( aSaved.vaArtifact ).toEqual([ "#ut-cccccc" ]);
  expect( aSaved.aEvidence ).toMatchObject({ cTestFiles: 1, cTestUnits: 1,
    sMeasurementRevision: "revision-a" });
});

// @proves s-pn4lzd
// @proves s-2bk6kc
/* {#ut-x2m8v4} */ test( "test command handles dirty, fresh, baseline, and explicit-full paths", () => {
  const aConfig = { aCoverage: { vaRun: [], vsDirSource: [] }};
  const aDone = { bComplete: true, aConfig,
    aState: { aFile: {}, aTagPath: {}, aTestUnits: {} },
    aMeasurement: { sRevision: "rev", aSuite: {
    root: { cPassed: 2, cFailed: 0, cSkipped: 1 }
  }}};
  let sOutput = "";
  let sError = "";
  const fRun = ( vsArg, aOverrides = {}) => fzMain( vsArg, sRoot,
    ( s ) => { sOutput += s; }, ( s ) => { sError += s; }, {
      faConfigRead: () => ({ sProblem: null, aConfig }),
      faReadDirty: () => ({ sProblem: null, vaPath: [], vaTag: [] }),
      faCheckFreshness: () => ({ bReusable: false, vaChangedPath: [] }),
      fzMeasure: ( aCtx ) => {
        if( aOverrides.fzMeasure ){ return aOverrides.fzMeasure( aCtx ); }
        return 0;
      },
      faStateRead: () => aDone,
      ...aOverrides
    });

  expect( fRun([])).toBe( 0 );
  expect( sOutput ).toContain( "2 passed, 0 failed, 1 skipped" );
  sOutput = "";
  expect( fRun([ "--full" ], { fzMeasure: ( aCtx ) => {
    expect( aCtx.vsChanged ).toBeUndefined();
    return 0;
  }})).toBe( 0 );
  expect( sOutput ).toContain( "Incremental test results" );

  sError = "";
  expect( fRun([], { faReadDirty: () => ({ sProblem: "bad queue" }) })).toBe( 1 );
  expect( sError ).toContain( "bad queue" );
  sError = "";
  expect( fRun([], { faCheckFreshness: () => ({ bReusable: true,
    aPrevious: { sId: "checkpoint-a", aEvidence: { cTestUnits: 3,
      cTestFiles: 2 } } }) })).toBe( 0 );
  expect( sOutput ).toContain( "checks run: 0" );
});

// @proves s-2a5v8m
// @proves s-gt5n9r
// @proves s-mz1u5x
// @proves s-ia6zkj
// @proves s-tg8b3e
/* {#ut-5xxk4p} */ test( "reuses a completed result when content and relationships are unchanged", () => {
  const aPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js", "#ut-aaaaaa" ], aBaseline, aCurrent });
  assert.strictEqual( aPlan.bFull, false );
  assert.deepStrictEqual( aPlan.vsRunTestFile, [] );
  assert.strictEqual( aPlan.cReusedTestFiles, 2 );
  assert.strictEqual( aPlan.cReusedTestUnits, 2 );
  assert.strictEqual( aPlan.vsInput.length, 2 );
  assert.deepStrictEqual( aCurrent.aTestUnits[ "test/two.test.js" ], [
    { sId: "it-bbbbbb", sKind: "integration" }
  ]);

  const aDependencyEdit = structuredClone( aCurrent );
  aDependencyEdit.aFile[ "src/leaf.js" ].sHash = fsDigest( "require( './other' );\n" );
  aDependencyEdit.aContract.aDependencies = [[ "src/leaf.js", [ "src/other.js" ] ]];
  fWrite( sRoot, "src/leaf.js", "require( './other' );\n" );
  const aDependencyPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/leaf.js" ], aBaseline, aCurrent: aDependencyEdit });
  assert.strictEqual( aDependencyPlan.bFull, false );
  assert.deepStrictEqual( aDependencyPlan.vsRunTestFile, [ "test/one.test.js" ] );

  const aReachabilityEdit = structuredClone( aCurrent );
  aReachabilityEdit.aReachable[ "test/one.test.js" ] = [
    "src/other.js", "test/one.test.js"
  ];
  const aReachabilityPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [], aBaseline, aCurrent: aReachabilityEdit });
  assert.deepStrictEqual( aReachabilityPlan.vsRunTestFile, [ "test/one.test.js" ] );
  assert.ok( aReachabilityPlan.vaInvalidation.some(( sReason ) => (
    /transitive dependency map changed/u.test( sReason )
  )));

  const aConfigBaseline = structuredClone( aBaseline );
  const aConfigCurrent = structuredClone( aCurrent );
  aConfigBaseline.aState.aFile[ "concord.json" ] = {
    sKind: "config", sHash: fsDigest( "old config" )
  };
  aConfigCurrent.aFile[ "concord.json" ] = {
    sKind: "config", sHash: fsDigest( "new config" )
  };
  fWrite( sRoot, "concord.json", "new config" );
  const aConfigChanged = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "concord.json" ], aBaseline: aConfigBaseline,
    aCurrent: aConfigCurrent });
  assert.strictEqual( aConfigChanged.bFull, true );
  assert.match( aConfigChanged.sReason, /shared test input changed/u );

  const aNoTestSpecBaseline = structuredClone( aBaseline );
  const aNoTestSpecCurrent = structuredClone( aCurrent );
  delete aNoTestSpecBaseline.aState.aTestSpecs;
  aNoTestSpecBaseline.aState.aFile[ "specs/one.md" ].sHash = fsDigest( "old spec" );
  aNoTestSpecCurrent.aFile[ "specs/one.md" ].sHash = fsDigest( "new spec" );
  fWrite( sRoot, "specs/one.md", "{#s-aaaaaa} New requirement.\n" );
  const aMissingTestSpecLinks = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "specs/one.md" ], aBaseline: aNoTestSpecBaseline,
    aCurrent: aNoTestSpecCurrent });
  assert.strictEqual( aMissingTestSpecLinks.bFull, true );
  assert.match( aMissingTestSpecLinks.sReason,
    /baseline lacks per-test specification relationships/u );

  const aUnknown = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "#ut-nope00" ], aBaseline, aCurrent });
  assert.strictEqual( aUnknown.bError, true );
  assert.match( aUnknown.vaProblem.join( " " ), /unknown tag/ );
  const aAmbiguous = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "#ut-aaaaaa" ], aBaseline,
    aCurrent: { ...aCurrent, aTagPath: { ...aCurrent.aTagPath,
      "#ut-aaaaaa": [ "test/one.test.js", "test/two.test.js" ] }} });
  assert.match( aAmbiguous.vaProblem.join( " " ), /ambiguous tag/ );
  const aInvalidPath = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "../outside.js" ], aBaseline, aCurrent });
  assert.match( aInvalidPath.vaProblem.join( " " ), /invalid project-relative path/ );
  const aAbsolute = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ path.join( sRoot, "src/shared.js" ) ], aBaseline, aCurrent });
  assert.match( aAbsolute.vaProblem.join( " " ), /invalid project-relative path/ );
  const aRootPath = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "." ], aBaseline, aCurrent });
  assert.match( aRootPath.vaProblem.join( " " ), /invalid project-relative path/ );
  const aNormalizedEscape = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/../../outside.js" ], aBaseline, aCurrent });
  assert.match( aNormalizedEscape.vaProblem.join( " " ), /invalid project-relative path/ );
  const aUnknownPath = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/missing.js" ], aBaseline, aCurrent });
  assert.match( aUnknownPath.vaProblem.join( " " ), /unknown project path/ );
  const sOutside = path.join( os.tmpdir(), "concord-outside-" + process.pid );
  fs.writeFileSync( sOutside, "outside\n" );
  fs.symlinkSync( sOutside, path.join( sRoot, "outside-link.js" ));
  const aSymlink = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "outside-link.js" ], aBaseline, aCurrent });
  fs.rmSync( sOutside, { force: true });
  assert.match( aSymlink.vaProblem.join( " " ), /invalid project-relative path/ );
  const aNoBaseline = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline: null, aCurrent });
  assert.match( aNoBaseline.sReason, /no complete reusable coverage baseline/ );
  const aNoGitIdentity = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ],
    aBaseline: { ...aBaseline, aState: { ...aBaseline.aState, sRevision: null }},
    aCurrent });
  assert.match( aNoGitIdentity.sReason, /Git content identities are unavailable/ );
  const sNonGitRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-non-git-" ));
  try{
    const aGitUnavailable = faPlanIncremental({ sDirRoot: sNonGitRoot,
      vsArg: [ "src/shared.js" ], aBaseline, aCurrent });
    assert.match( aGitUnavailable.sReason,
      /Git content identities are unavailable/ );
  } finally { fs.rmSync( sNonGitRoot, { recursive: true, force: true }); }
  fWrite( sRoot, "untracked.txt", "outside index\n" );
  const aUnknownGitInput = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline,
    aCurrent: { ...aCurrent, aGitInput: { "untracked.txt": "new-content" }} });
  assert.equal( aUnknownGitInput.bFull, false );
  const aNoTestRecords = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline: { ...aBaseline, vaRecord: [] },
    aCurrent });
  assert.equal( aNoTestRecords.bFull, true );
  assert.match( aNoTestRecords.sReason, /2\/2 test units \(60%\)/u );
  const aDynamic = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline,
    aCurrent: { ...aCurrent, vaUnexaminedConfigPath: [ "jest.config.js" ] }});
  assert.match( aDynamic.sReason, /dynamic or unresolved dependencies/ );
});

// @proves s-hu6p0s
// @proves s-iv7q1t
// @proves s-ly0t4w
// @proves s-uejiax
// @proves s-wcxhet
// @proves s-lt93z1
// @proves s-e4v7qa
// @proves s-j6m5pc
// @proves s-h5k9dz
/* {#ut-r3q5n9} */ test( "selects transitive and runtime dependents and expands for uncertain dependencies", () => {
  fWrite( sRoot, "src/shared.js", "exports.value = 2;\n" );
  aCurrent.aFile[ "src/shared.js" ] = {
    sKind: "source", sHash: fsDigest( "exports.value = 2;\n" )
  };
  aCurrent.vaUnexaminedTestPath = [ "test/two.test.js" ];
  aCurrent.aContract.aUnexamined = [[ "test/two.test.js", [ "dynamic import" ] ]];
  const aPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline, aCurrent });
  assert.strictEqual( aPlan.bFull, true );
  assert.match( aPlan.sReason, /2\/2 test units \(60%\)/u );

  const aUnknownDependency = { ...aCurrent,
    vaUnexaminedSourcePath: [ "src/shared.js" ] };
  const aUnknownPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline,
    aCurrent: aUnknownDependency });
  assert.strictEqual( aUnknownPlan.bFull, true );
  const aUnmeasuredBaseline = { ...aBaseline, vaRecord: aBaseline.vaRecord.map(
    ( aRecord ) => aRecord.sPathTest === "test/two.test.js"
      ? { ...aRecord, vaUnmeasured: [ "child process" ] } : aRecord
  )};
  const aUnmeasuredPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline: aUnmeasuredBaseline,
    aCurrent: { ...aCurrent, vaUnexaminedSourcePath: [] }});
  assert.strictEqual( aUnmeasuredPlan.bFull, true );

  const aMissingRecord = { ...aBaseline, vaRecord: [ aBaseline.vaRecord[ 0 ] ] };
  const aMissingPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline: aMissingRecord, aCurrent });
  assert.strictEqual( aMissingPlan.bFull, true );
  const aNewTest = { ...aCurrent,
    aTestUnits: { ...aCurrent.aTestUnits,
      "test/new.test.js": [{ sId: "ut-new000", sKind: "unit" }] },
    aFile: { ...aCurrent.aFile,
      "test/new.test.js": { sKind: "test", sHash: "new" } }
  };
  const aAddedPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline, aCurrent: aNewTest });
  assert.strictEqual( aAddedPlan.bFull, true );

  const aSpecChanged = { ...aCurrent,
    aFile: { ...aBaseline.aState.aFile,
    "specs/one.md": { sKind: "spec", sHash: "changed" }
    }, vaUnexaminedTestPath: [],
    aReachable: aBaseline.aState.aReachable };
  const aSpecPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "specs/one.md" ], aBaseline, aCurrent: aSpecChanged });
  assert.strictEqual( aSpecPlan.bFull, false );
  assert.deepStrictEqual( aSpecPlan.vsRunTestFile, [] );
  assert.deepStrictEqual( aSpecPlan.vaMappingChanged, [ "test/one.test.js" ] );
  const aConfigDependency = { ...aCurrent,
    vaConfigDependencyPath: [ "src/shared.js" ] };
  assert.match( faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline,
    aCurrent: aConfigDependency }).sReason, /test configuration dependency changed/ );
  const aUnclassifiable = { ...aCurrent,
    aFile: { ...aCurrent.aFile,
      "misc/unknown.bin": { sKind: "unknown", sHash: "new" }
    }
  };
  assert.match( faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline,
    aCurrent: aUnclassifiable }).sReason, /changed input cannot be classified safely/ );
  const aUnreached = { ...aCurrent, aReachable: {},
    vaUnexaminedTestPath: [] };
  const aNoRecordBaseline = { ...aBaseline, vaRecord: aBaseline.vaRecord.map(
    ( aRecord ) => ({ ...aRecord, aFile: {} })
  )};
  const aUnreachedPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline: aNoRecordBaseline,
    aCurrent: aUnreached });
  assert.ok( aUnreachedPlan.vaInvalidation.some(( s ) => (
    s.includes( "no recorded test dependency reaches src/shared.js" )
  )));
});

// @proves s-izfdav
/* {#ut-88kj43} */ test( "uses the full-run threshold only when at least 60 percent of units are affected", () => {
  const aOneChanged = { ...aCurrent,
    aFile: { ...aCurrent.aFile,
      "test/one.test.js": { sKind: "test", sHash: fsDigest( "test one changed" ) }
    }};
  const aPartial = faPlanIncremental({ sDirRoot: sRoot, vsArg: [],
    aBaseline, aCurrent: aOneChanged });
  assert.equal( aPartial.bFull, false );
  assert.deepEqual( aPartial.vsRunTestFile, [ "test/one.test.js" ] );

  const aBothChanged = { ...aOneChanged,
    aFile: { ...aOneChanged.aFile,
      "test/two.test.js": { sKind: "test", sHash: fsDigest( "test two changed" ) }
    }};
  const aFull = faPlanIncremental({ sDirRoot: sRoot, vsArg: [],
    aBaseline, aCurrent: aBothChanged });
  assert.equal( aFull.bFull, true );
  assert.match( aFull.sReason, /2\/2 test units \(60%\)/u );
});

// @proves s-jw8r2u
// @proves s-kx9s3v
// @proves s-pc4x8a
// @proves s-qd5y9b
// @proves s-nouup0
/* {#ut-q7d2m6} */ test( "falls back when shared contract inputs changed and preserves state on atomic write failure", () => {
  const aPlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "specs/one.md" ], aBaseline,
    aCurrent: { ...aCurrent,
      aContract: { ...aCurrent.aContract, sConfig: "contract-b" } }});
  assert.strictEqual( aPlan.bFull, true );
  assert.match( aPlan.sReason, /configuration, environment, parser/u );

  assert.strictEqual( fWriteIncrementalState( sRoot, aBaseline ), true );
  const sStatePath = path.join( sRoot, "tmp/spec-coverage/incremental/completed.json" );
  const sBefore = fs.readFileSync( sStatePath, "utf8" );
  const fxRename = fs.renameSync;
  fs.renameSync = () => { throw new Error( "simulated interrupted replacement" ); };
  try{
    assert.strictEqual( fWriteIncrementalState( sRoot, {
      ...aBaseline, aState: { ...aBaseline.aState, sContract: "new" }
    }), false );
  } finally { fs.renameSync = fxRename; }
  assert.strictEqual( fs.readFileSync( sStatePath, "utf8" ), sBefore );
  assert.strictEqual( faIncrementalStateRead( sRoot ).aState.sContract,
    "contract-a" );
});

// @proves s-na2v6y
// @proves s-uh9c4f
// @proves s-vi0d5g
// @proves s-wj1e6h
// @proves s-xk2f7i
// @proves s-zm4h9k
/* {#ut-m9n6q4} */ test( "merges only current test records and removes stale changed-source coverage", () => {
  const aPlan = { bFull: false, vsRunTestFile: [ "test/one.test.js" ],
    vaCodeChanged: [ "src/shared.js" ] };
  const aMerged = faRecordsMerge( aBaseline, [
    { sSuite: "root", sPathTest: "test/one.test.js", aFile: {
      "src/shared.js": { vnLine: [ 2 ]}
    }}
  ], aPlan, aCurrent );
  assert.strictEqual( aMerged.length, 2 );
  assert.deepStrictEqual( aMerged[ 0 ].aFile[ "src/shared.js" ].vnLine, [ 2 ]);
  assert.strictEqual( aMerged[ 1 ].aFile[ "src/shared.js" ], undefined );

  const aNoDeleted = { ...aCurrent, aTestUnits: {
    "test/one.test.js": aCurrent.aTestUnits[ "test/one.test.js" ]
  }, aFile: Object.fromEntries( Object.entries( aCurrent.aFile ).filter(
    ([ sPath ]) => sPath !== "test/two.test.js"
  )) };
  const aDeletePlan = faPlanIncremental({ sDirRoot: sRoot,
    vsArg: [ "src/shared.js" ], aBaseline, aCurrent: aNoDeleted });
  assert.strictEqual( aDeletePlan.cDeletedTestFiles, 1 );
  const aAfterDelete = faRecordsMerge( aBaseline, [], {
    bFull: false, vsRunTestFile: []
  }, aNoDeleted );
  assert.deepStrictEqual( aAfterDelete.map(( a ) => a.sPathTest ), [
    "test/one.test.js"
  ]);
  assert.deepStrictEqual( faSuiteSummaries([
    { sSuite: "root", aSummary: { cPassed: 3, cFailed: 0, cSkipped: 1 }}
  ]), { root: { cPassed: 3, cFailed: 0, cSkipped: 1 }});
});

// @proves s-pn4lzd
// @proves s-bn7f4k
// @proves s-cp8h5m
// @proves s-dq9j6n
// @proves s-er3k7p
// @proves s-5c73df
// @proves s-3f92e6
// @proves s-yl3g8j
// @proves s-ob3w7z
// @proves s-re6z0c
/* {#ut-w3r8n2} */ test( "test command validates arguments and reports completed result counts", () => {
  let sOut = "";
  let sErr = "";
  const aDeps = {
    faConfigRead: () => ({ aConfig: { aCoverage: {} }}),
    fzMeasure: ( aContext ) => {
      assert.strictEqual( Number.isNaN( Date.parse( aContext.fsTime() )), false );
      return 0;
    },
    faStateRead: () => ({ aMeasurement: {
      aSuite: { root: { cPassed: 4, cFailed: 0, cSkipped: 1 }}
    }})
  };
  assert.strictEqual( fzMain([ "--bogus" ], sRoot, ( s ) => { sOut += s; },
    ( s ) => { sErr += s; }, aDeps ), 2 );
  assert.match( sErr, /usage: concord test/ );
  sErr = "";
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps ), 0 );
  assert.match( sOut, /4 passed, 0 failed, 1 skipped/ );

  sErr = "";
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    () => {}, ( s ) => { sErr += s; }, {
      faConfigRead: () => ({ sProblem: "invalid settings" })
    }), 2 );
  assert.match( sErr, /invalid settings/ );
  // Exercise the real settings reader as well as the injected-reader paths.
  fWriteConcord( sRoot, { coverage: {
    runs: [{ name: "root", directory: "." }],
    commands_before: [], source_directories: [ "src" ], review_file: "review.md"
  }});
  const sPathLegacyMeasurement = fsPathMeasurement( sRoot );
  fs.mkdirSync( path.dirname( sPathLegacyMeasurement ), { recursive: true });
  fs.writeFileSync( sPathLegacyMeasurement,
    JSON.stringify({ vaUnit: [], vaRegion: [], aFile: {} }));
  sErr = "";
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    () => {}, ( s ) => { sErr += s; }, {
      fzMeasure: () => 0, faStateRead: () => null
    }), 1 );
  assert.match( sErr, /no reusable coverage measurement/ );
  sErr = "";
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    () => {}, ( s ) => { sErr += s; }, {
      faConfigRead: () => ({ aConfig: {} })
    }), 2 );
  assert.match( sErr, /declares no coverage suites/ );

  sErr = "";
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    () => {}, ( s ) => { sErr += s; }, {
      faConfigRead: () => ({ aConfig: { aCoverage: {} }}),
      fzMeasure: () => 0,
      faStateRead: () => null
    }), 1 );
  assert.match( sErr, /no reusable coverage measurement/ );

  // The public command's default dependencies remain safe on a misconfigured
  // project, while injected execution errors propagate without reading state.
  const sEmptyRoot = fs.mkdtempSync(
    path.join( os.tmpdir(), "concord-incremental-test-no-config-" )
  );
  try{
    sErr = "";
    assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sEmptyRoot,
      () => {}, ( s ) => { sErr += s; }), 2 );
    assert.match( sErr, /invalid|missing|concord\.json/i );
  } finally { fs.rmSync( sEmptyRoot, { recursive: true, force: true }); }
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    () => {}, () => {}, {
      faConfigRead: () => ({ aConfig: { aCoverage: {} }}),
      fzMeasure: () => 9,
      faStateRead: () => { throw new Error( "state read must not follow failure" ); }
    }), 9 );
  sOut = "";
  assert.strictEqual( fzMain([ "--changed", "src/shared.js" ], sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faConfigRead: () => ({ aConfig: { aCoverage: {} }}),
      fzMeasure: () => 0
    }), 1 );
  assert.match( sErr, /no reusable coverage measurement/ );
});

// @proves s-bnd061
// @proves s-bnd060
/* {#ut-v5d9k1} */ test( "stale parse-index refresh retains the completed coverage baseline", () => {
  fWriteConcord( sRoot, { coverage: {
    runs: [{ name: "root", directory: "." }],
    commands_before: [], source_directories: [ "src" ], review_file: "review.md"
  }});
  // Snapshot relation hashes include spec roots, links, and the unit-to-spec
  // relationship; the source graph walk below also exercises transitive edges.
  const sPathSpec = path.join( sRoot, "specs", "one.md" );
  fs.writeFileSync( sPathSpec, "{#s-aaaaaa <arch} Requirement.\n" );
  fs.writeFileSync( path.join( sRoot, "test", "one.test.js" ),
    '// @proves s-aaaaaa\n'
      + '/* {#ut-aaaaaa} */ test( "one", () => {} );\n'
  );
  fWrite( sRoot, "src/helper.js", "require( './nested' );\n" );
  fWrite( sRoot, "src/nested.js", "exports.ready = true;\n" );
  fs.writeFileSync( path.join( sRoot, "test", "one.test.js" ),
    '// @proves s-aaaaaa\n'
      + 'require( "../src/helper" );\n'
      + '/* {#ut-aaaaaa} */ test( "one", () => {} );\n'
  );
  const sOriginal = fs.readFileSync( sPathSpec, "utf8" );
  const aStat = fs.statSync( sPathSpec );
  const aBefore = faCurrentRunState( sRoot, {} );
  assert.strictEqual( aBefore.sProblem, null );
  assert.deepStrictEqual( aBefore.aTestUnits[ "test/one.test.js" ], [
    { sId: "ut-aaaaaa", sKind: "unit" }
  ]);
  expect( aBefore.aReachable[ "test/one.test.js" ]).toEqual(
    expect.arrayContaining([ "src/helper.js", "src/nested.js" ])
  );
  assert.strictEqual( aBefore.aFile[ "specs/one.md" ].sKind, "spec" );
  let bThrow = true;
  const fReadFileSync = fs.readFileSync;
  fs.readFileSync = ( sPath, ...vaArg ) => {
    if( bThrow && String( sPath ).endsWith( path.join( "specs", "one.md" ))){
      bThrow = false;
      throw new Error( "simulated source disappearance during snapshot" );
    }
    return fReadFileSync( sPath, ...vaArg );
  };
  let aRefreshed;
  try{ aRefreshed = faCurrentRunState( sRoot, {} ); }
  finally{ fs.readFileSync = fReadFileSync; }
  assert.strictEqual( aRefreshed.sProblem, null );
  assert.strictEqual( bThrow, false );
  fWrite( sRoot, "src/dependencies.js",
    "require( 'node:fs' ); require( './missing-local-module' );\n" );
  const aDependencyState = faCurrentRunState( sRoot, {} );
  assert.strictEqual( aDependencyState.sProblem, null );
  assert.ok( aDependencyState.aContract.aUnexamined.some(([ sPath, vaReason ]) => (
    sPath === "src/dependencies.js"
      && vaReason.some(( sReason ) => sReason.includes( "unresolved local dependency" ))
  )));
  fWrite( sRoot, "setup.js", "globalThis.setupComplete = true;\n" );
  const aWithSetup = faCurrentRunState( sRoot, {
    vaRun: [{ sDirRun: "." }]
  }, { faConfigRead: () => ({
    setupFiles: [ null, "<rootDir>/setup.js" ], setupFilesAfterEnv: [ false ]
  })});
  assert.strictEqual( aWithSetup.sProblem, null );
  assert.strictEqual( aWithSetup.aFile[ "setup.js" ].sKind, "config" );
  const aUnitsFromCalls = faTestUnitsFromModel({
    fvaTest: () => [{ sPath: "test/one.test.js", vaTestIdentity: [
      { sId: "ut-aaaaaa", sKind: "unit" }
    ]}]
  }, { vaCallTest: [
    { sPath: "test/one.test.js", sUnitId: "#ut-aaaaaa", sTestKind: "unit" },
    { sPath: "test/one.test.js", sUnitId: "#it-bbbbbb", sTestKind: "integration" },
    { sPath: "test/new.test.js", sUnitId: "#ut-cccccc", sTestKind: "unit" },
    { sPath: "test/ignored.test.js", sUnitId: null, sTestKind: "unit" },
    { sPath: "test/ignored.test.js", sUnitId: "#ut-dddddd", sTestKind: "unknown" }
  ]});
  assert.deepStrictEqual( aUnitsFromCalls, {
    "test/new.test.js": [{ sId: "ut-cccccc", sKind: "unit" }],
    "test/one.test.js": [
      { sId: "ut-aaaaaa", sKind: "unit" },
      { sId: "it-bbbbbb", sKind: "integration" }
    ]
  });
  assert.deepStrictEqual( faTestSpecsFromModel({ vaCallTest: [
    { sPath: "test/z.test.js", sUnitId: "#ut-aaaaaa",
      vaStmtLinked: [{ sId: "s-zzzzzz" }, { sId: "s-aaaaaa" }] },
    { sPath: "test/a.test.js", sUnitId: "#ut-bbbbbb",
      vaStmtLinked: [{ sId: "s-bbbbbb" }] }
  ]}), {
    "test/a.test.js": [ "#s-bbbbbb" ],
    "test/z.test.js": [ "#s-aaaaaa", "#s-zzzzzz" ]
  });
  const sPathCompleted = path.join( sRoot, "tmp", "spec-coverage",
    "incremental", "completed.json" );
  fs.mkdirSync( path.dirname( sPathCompleted ), { recursive: true });
  fs.writeFileSync( sPathCompleted, "completed measurement" );

  fs.writeFileSync( sPathSpec, sOriginal.replace( "Requirement.", "Requirement!" ));
  fs.utimesSync( sPathSpec, aStat.atime, aStat.mtime );
  const aAfter = faCurrentRunState( sRoot, {} );

  assert.strictEqual( aAfter.sProblem, null );
  assert.notStrictEqual( aAfter.aFile[ "specs/one.md" ].sHash,
    aBefore.aFile[ "specs/one.md" ].sHash );
  assert.strictEqual( fs.readFileSync( sPathCompleted, "utf8" ),
    "completed measurement" );

  // Exercise snapshot construction against a controlled parsed model so that
  // sidecars, implementation identities, relation roots, dynamic dependencies,
  // and Git tombstones have deterministic inputs.
  const sModelRoot = fs.mkdtempSync(
    path.join( os.tmpdir(), "concord-incremental-state-model-" )
  );
  try{
    fWriteConcord( sModelRoot );
    const sSpecText = "{#s-aaaaaa <arch} Requirement.\n";
    const sTestText = "/* {#ut-aaaaaa} */ test( \"one\", () => {} );\n";
    const sImplText = "// @implements s-aaaaaa\n// #im-12345678\nexports.ok = true;\n";
    const sHelperText = "exports.ready = true;\n";
    const sSideTarget = "{\"value\":1}\n";
    const sSidecarText = "--- a/assets/data.json\n+++ b/assets/data.json\n";
    fWrite( sModelRoot, "specs/one.md", sSpecText );
    fWrite( sModelRoot, "test/one.test.js", sTestText );
    fWrite( sModelRoot, "src/implemented.js", sImplText );
    fWrite( sModelRoot, "src/helper.js", sHelperText );
    fWrite( sModelRoot, "src/dynamic.js", "// dynamic dependency\n" );
    fWrite( sModelRoot, "src/unknown.js", "// dynamic dependency\n" );
    fWrite( sModelRoot, "assets/data.json", sSideTarget );
    fWrite( sModelRoot, "assets/data.json.concord", sSidecarText );
    fWrite( sModelRoot, "src/deleted.js", "exports.old = true;\n" );
    fGit( sModelRoot, "init", "-q" );
    fGit( sModelRoot, "config", "user.name", "Concord Test" );
    fGit( sModelRoot, "config", "user.email", "concord-test@example.invalid" );
    fGit( sModelRoot, "add", "." );
    fGit( sModelRoot, "commit", "-qm", "snapshot baseline" );
    const sModelRevision = fGit( sModelRoot, "rev-parse", "HEAD" );
    fs.rmSync( path.join( sModelRoot, "src/deleted.js" ));
    fWrite( sModelRoot, "src/new.js", "exports.new = true;\n" );

    const aReader = {
      aConfig: { aCoverage: { vaRun: [] } },
      aParseCache: { sFingerprint: "parser-v1" },
      fvaSpec: () => [{ sPath: "specs/one.md", sText: sSpecText }],
      fvaTest: () => [{ sPath: "test/one.test.js", sText: sTestText,
        vaTestIdentity: [{ sId: "ut-aaaaaa", sKind: "unit" }] }],
      faFilesRead: () => ({ vaCiter: [
        { sPath: "src/implemented.js", sText: sImplText },
        { sPath: "src/helper.js", sText: sHelperText },
        { sPath: "assets/data.json", sText: sSideTarget,
          sTextTarget: sSideTarget, sPathSidecar: "assets/data.json.concord",
          sTextSidecar: sSidecarText, bSide: true }
      ] })
    };
    const aModel = {
      vaMarker: [
        { sId: "s-aaaaaa", sPath: "specs/one.md", sText: sSpecText,
          vaRoot: [{ sText: "<arch" }] },
        { sId: "ut-aaaaaa", sPath: "test/one.test.js", sText: sTestText,
          vaRoot: [] }
      ],
      vaLinkAny: [{ sPath: "src/implemented.js", nLine: 1,
        sText: "@implements s-aaaaaa" }],
      vaCodeRef: [
        { sKind: "implements", sPath: "src/implemented.js",
          nSourceStartLine: 1, nSourceEndLine: 3,
          sImplementationId: "12345678", sTarget: "#s-aaaaaa" },
        { sKind: "implements", sPath: "src/implemented.js",
          nSourceStartLine: 1, nSourceEndLine: 3,
          sImplementationId: "87654321", sTarget: "#s-aaaaaa" },
        { sKind: "tested-by", sPath: "src/implemented.js",
          nSourceStartLine: 1, nSourceEndLine: 2, sTarget: "#ut-aaaaaa" },
        { sKind: "tested-by", sPath: "src/implemented.js",
          nSourceStartLine: 2, nSourceEndLine: 3, sTarget: "#ut-aaaaaa" }
      ],
      vaCallTest: [{ sPath: "test/one.test.js", sUnitId: "ut-aaaaaa",
        sTestKind: "unit", vaStmtLinked: [{ sId: "s-aaaaaa" }] }],
      vaSideBad: [],
      aLines: { vaImplements: [{ sImplementationId: "12345678",
      sPathCode: "src/implemented.js" }] }
    };
    jest.doMock(
      "../../project-index/scripts/project-relationship-context.js",
      () => ({
      faContextModel: () => ({ reader: aReader, aModel })
      })
    );
    jest.doMock( "../../language-readers/scripts/languages", () => ({
      faDependenciesForPath: ( sText ) => {
        if( sText.includes( "dynamic dependency" )){
          return { vaDependency: [], vaUnexamined: [{}] };
        }
        if( sText.includes( "helper dependency" )){
          return { vaDependency: [{ sSpecifier: "../src/helper" }], vaUnexamined: [] };
        }
        if( sText.includes( "nested dependency" )){
          return { vaDependency: [{ sSpecifier: "./implemented" }], vaUnexamined: [] };
        }
        return { vaDependency: [], vaUnexamined: [] };
      }
    }));
    let faModelRunState;
    jest.isolateModules(() => {
      faModelRunState = require( "../scripts/incremental-test-state.js" )
        .faCurrentRunState;
    });
    fWrite( sModelRoot, "test/one.test.js", sTestText + "// helper dependency\n" );
    aReader.fvaTest = () => [{ sPath: "test/one.test.js",
      sText: sTestText + "// helper dependency\n",
      vaTestIdentity: [{ sId: "ut-aaaaaa", sKind: "unit" }] }];
    fWrite( sModelRoot, "src/helper.js", "// nested dependency\n" );
    aReader.faFilesRead = () => ({ vaCiter: [
      { sPath: "src/implemented.js", sText: sImplText },
      { sPath: "src/helper.js", sText: "// nested dependency\n" },
      { sPath: "assets/data.json", sText: sSideTarget,
        sTextTarget: sSideTarget, sPathSidecar: "assets/data.json.concord",
        sTextSidecar: sSidecarText, bSide: true },
      { sPath: "src/dynamic.js", sText: "// dynamic dependency\n" },
      { sPath: "src/unknown.js", sText: "// dynamic dependency\n" }
    ] });
    const aModelRun = faModelRunState( sModelRoot, {}, {
      ftGit: () => ({ sRevision: sModelRevision })
    });
    jest.dontMock( "../../project-index/scripts/project-relationship-context.js" );
    jest.dontMock( "../../language-readers/scripts/languages" );
    assert.strictEqual( aModelRun.sProblem, null );
    expect( aModelRun.aReachable[ "test/one.test.js" ]).toEqual(
      expect.arrayContaining([ "src/helper.js", "src/implemented.js" ])
    );
    assert.ok( aModelRun.aTagPath[ "#im-12345678" ]
      .includes( "src/implemented.js" ));
    assert.ok( aModelRun.aFile[ "assets/data.json.concord" ] );
    assert.strictEqual( aModelRun.aGitInput[ "src/deleted.js" ], "<deleted>" );
    assert.ok( aModelRun.aGitInput[ "src/new.js" ] );
    assert.ok( aModelRun.aContract.aUnexamined.length >= 2 );

    // A parser-index sidecar record with an unavailable backing file is stale;
    // after a prior refresh it must fail rather than claim a current snapshot.
    const fReadOriginal = fs.readFileSync;
    fs.readFileSync = ( sPath, ...vaArg ) => {
      if( String( sPath ).endsWith( "assets/data.json.concord" )){
        throw new Error( "simulated missing sidecar" );
      }
      return fReadOriginal( sPath, ...vaArg );
    };
    let aMissingSidecar;
    try{
      aMissingSidecar = faModelRunState( sModelRoot, {}, {
        bCacheRebuilt: true, ftGit: () => ({ sRevision: sModelRevision })
      });
    } finally { fs.readFileSync = fReadOriginal; }
    assert.match( aMissingSidecar.sProblem,
      /project parse index disagrees with current file content/ );
  } finally {
    jest.dontMock( "../../project-index/scripts/project-relationship-context.js" );
    jest.dontMock( "../../language-readers/scripts/languages" );
    fs.rmSync( sModelRoot, { recursive: true, force: true });
  }
});

// @proves s-hp5k2d
// @proves s-n7q3w1
// @proves s-5x8v2n
// @proves s-v7k3p9
/* {#ut-c7p4j8} */ test( "environment fingerprint ignores invocation metadata but retains test inputs", () => {
  const aBase = {
    NODE_ENV: "test", PATH: "/project/bin", HOME: "/project",
    API_MODE: "first", CODEX_TOOL_CALL_ID: "first",
    CONCORD_TIMING_COMMAND: "validate", CONCORD_TIMING_ENTRY: "validate.js",
    npm_lifecycle_event: "validate", npm_lifecycle_script: "bin/concord validate",
    SHLVL: "1"
  };
  const aNextCall = {
    ...aBase,
    CODEX_TOOL_CALL_ID: "second",
    CONCORD_TIMING_COMMAND: "spec-coverage",
    CONCORD_TIMING_ENTRY: "spec-coverage.js",
    npm_lifecycle_event: "spec-coverage",
    npm_lifecycle_script: "bin/concord spec-coverage",
    SHLVL: "2"
  };
  expect( faEnvironmentForTests( aBase, [ "API_MODE" ])).toEqual(
    faEnvironmentForTests( aNextCall, [ "API_MODE" ])
  );
  expect( faEnvironmentForTests({ ...aNextCall, NODE_ENV: "production" },
    [ "API_MODE" ])).not.toEqual( faEnvironmentForTests( aBase,
    [ "API_MODE" ]));
  expect( faEnvironmentForTests({ ...aBase, API_MODE: "second" },
    [ "API_MODE" ])).not.toEqual( faEnvironmentForTests( aBase,
    [ "API_MODE" ]));
  expect( faEnvironmentForTests({ ...aBase, API_MODE: "second" }))
    .toEqual( faEnvironmentForTests( aBase ));
  expect( faEnvironmentForTests({ ...aBase, UNRELATED_LAUNCHER: "one" }))
    .toEqual( faEnvironmentForTests({ ...aBase, UNRELATED_LAUNCHER: "two" }));
});

// @proves s-pn4lzd
/* {#ut-x8k2m5} */ test( "the test binary forwards the default incremental request", () => {
  const sBinary = fs.readFileSync( path.resolve( __dirname, "../bin/test" ),
    "utf8" );
  const fStdout = jest.fn();
  const aProcess = { argv: [ "node", "bin/test" ],
    cwd: () => sRoot, stdout: { write: fStdout }, stderr: { write: jest.fn() }};
  vm.runInNewContext( sBinary, {
    process: aProcess,
    require: ( sModule ) => {
      if( sModule !== "../scripts/incremental-test-command.js" ){
        throw new Error( "unexpected test binary import " + sModule );
      }
      return { fzMain: ( vsArg, sDir, fWrite ) => {
        assert.deepStrictEqual( Array.from( vsArg ), [] );
        assert.strictEqual( sDir, sRoot );
        fWrite( "completed\n" );
        return 0;
      }};
    }
  }, { filename: path.resolve( __dirname, "../bin/test" ) });
  expect( fStdout ).toHaveBeenCalledWith( "completed\n" );
  assert.strictEqual( aProcess.exitCode, 0 );

  const fStderr = jest.fn();
  const aBadProcess = { argv: [ "node", "bin/test", "--bad" ],
    cwd: () => sRoot, stdout: { write: jest.fn() }, stderr: { write: fStderr }};
  vm.runInNewContext( sBinary, {
    process: aBadProcess,
    require: () => ({ fzMain: ( vsArg, sDir, fOut, fErr ) => {
      expect( Array.from( vsArg )).toEqual([ "--bad" ]);
      fErr( "usage\n" );
      return 2;
    }})
  }, { filename: path.resolve( __dirname, "../bin/test" ) });
  expect( fStderr ).toHaveBeenCalledWith( "usage\n" );
  expect( aBadProcess.exitCode ).toBe( 2 );
  const vaArgOriginal = process.argv;
  const nExitOriginal = process.exitCode;
  const fRealStderr = jest.spyOn( process.stderr, "write" )
    .mockImplementation(() => true);
  const sEntry = require.resolve( "../bin/test" );
  try{
    process.argv = [ "node", sEntry, "--bad" ];
    delete require.cache[ sEntry ];
    require( "../bin/test" );
    expect( process.exitCode ).toBe( 2 );
    expect( fRealStderr ).toHaveBeenCalledWith( expect.stringContaining( "usage:" ));
  } finally {
    fRealStderr.mockRestore();
    process.argv = vaArgOriginal;
    process.exitCode = nExitOriginal;
    delete require.cache[ sEntry ];
  }
});

// @proves s-yl3g8j
// @proves s-kgegmr
// @proves s-mmmu70
/* {#ut-k2v5d8} */ test( "incremental report identifies inputs, reuse, uncertainty, revision and duration", () => {
  let sReport = "";
  fWriteIncrementalRunReport({
    bFullFallback: false, vsInput: [ "#s-aaaaaa" ],
    cExecutedTestFiles: 1, cReusedTestFiles: 2,
    cExecutedTestUnits: 1, cReusedTestUnits: 2,
    cExecutedSuites: 1, cReusedSuites: 1,
    cExecutedSourceFiles: 1, cReusedSourceFiles: 3,
    nElapsedMs: 42, vaInvalidation: [ "source changed" ],
    vaMappingChanged: [ "test/one.test.js" ], cMappingFilesRechecked: 1,
    vaUnresolved: [ "dynamic import" ]
  }, { sRevision: "revision-a" }, ( s ) => { sReport += s; });
  assert.match( sReport, /inputs: #s-aaaaaa/ );
  assert.match( sReport, /1 test files executed, 2 reused/ );
  assert.match( sReport, /1 test units executed, 2 reused/ );
  assert.match( sReport, /unresolved dependency evidence: dynamic import/ );
  assert.match( sReport, /1 test files had Concord relationship mappings rechecked/ );
  assert.match( sReport, /mapping rechecked: test\/one.test.js/ );
  assert.match( sReport, /elapsed 42 ms/ );
  assert.match( sReport, /measurement revision revision-a/ );
});

// @proves s-pn4lzd
/* {#ut-c4w7p2} */ test( "Concord dispatches test to the incremental test entry point", () => {
  const aPlan = faDispatchPlan([ "test", "--changed", "src/shared.js" ],
    path.join( sRoot, "bin" ), { asCommands, fsBinaryForCommand });
  assert.strictEqual( aPlan.sCommandPath, path.join( sRoot, "bin/test" ));
  assert.deepStrictEqual( aPlan.vsForward, [ "--changed", "src/shared.js" ]);
});

// @proves s-ia6zkj
/* {#ut-z7v3j1} */ test( "spec-coverage --changed selects through the incremental measurement path", () => {
  let sErr = "";
  assert.strictEqual( fzCoverageMain([ "--changed" ], sRoot,
    () => {}, ( s ) => { sErr += s; }, {
      faConfigRead: () => ({ sProblem: null, aConfig: { aCoverage: {} }}),
      fzMeasure: () => { throw new Error( "must not measure without inputs" ); }
    }), 2 );
  assert.match( sErr, /--changed requires at least one tag or file/ );

  let sOut = "";
  let sReportCalled = false;
  const aMeasurement = {
    sRevision: "revision-b",
    aIncrementalRun: {
      cExecutedTestFiles: 1, cReusedTestFiles: 2,
      cExecutedTestUnits: 1, cReusedTestUnits: 2,
      cExecutedSourceFiles: 1, cReusedSourceFiles: 3,
      nElapsedMs: 52
    }
  };
  const zExit = fzCoverageMain([ "--changed", "#s-aaaaaa" ], sRoot,
    ( s ) => { sOut += s; }, () => {}, {
      faConfigRead: () => ({ sProblem: null, aConfig: { aCoverage: {} }}),
      fzMeasure: ( aCtx ) => {
        assert.deepStrictEqual( aCtx.vsChanged, [ "#s-aaaaaa" ]);
        return 0;
      },
      faStateRead: () => ({ aMeasurement }),
      fzReport: ( aCtx, aGot ) => {
        assert.strictEqual( aGot, aMeasurement );
        sReportCalled = true;
        return 0;
      }
    });
  assert.strictEqual( zExit, 0 );
  assert.strictEqual( sReportCalled, true );
  assert.match( sOut, /Incremental coverage: complete/ );
  assert.match( sOut, /1 test units executed, 2 reused/ );
  assert.match( sOut, /elapsed 52 ms/ );
});
