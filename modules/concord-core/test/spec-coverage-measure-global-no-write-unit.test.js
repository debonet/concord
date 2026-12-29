"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

jest.mock( "../scripts/spec-coverage-map.js", () => ({
  LinkReader: class {
    faLinks(){ return { aTestIndex: new Map() };}
  },
  faMapJoined: jest.fn()
}));

const { faMapJoined } = require( "../scripts/spec-coverage-map.js" );
const { fzMeasure } = require( "../scripts/spec-coverage-measure.js" );
const { faCurrentRunState } = require( "../scripts/incremental-test-state.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "../../../tmp/coverage-measure-no-write-unit-" )
);
const vsProtected = [
  "data/keep.json",
  "specs/keep.md",
  "implementation_notes/keep.md",
  "src/keep.js",
  "test/keep.test.js",
  "package.json",
  "jest.config.js",
  "spec-coverage-review.md"
];

const fWriteProtected = () => vsProtected.forEach(( sPath, n ) => {
  const sPathAbs = path.join( sDirRoot, sPath );
  fs.mkdirSync( path.dirname( sPathAbs ), { recursive: true });
  fs.writeFileSync( sPathAbs, "protected " + n + "\n" );
});

const faProtectedSnapshot = () => Object.fromEntries(
  vsProtected.map(( sPath ) => [
    sPath,
    fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
  ])
);

const aCoverage = {
  vsCommandBefore: [],
  vaRun: [
    { sName: "root", sDirRun: ".", sRunner: "jest" },
    { sName: "web", sDirRun: "site", sRunner: "jest" }
  ],
  vsDirSource: []
};
const runner = {
  fbCommand: jest.fn(() => true),
  faRunSuite: jest.fn(() => ({
    aSummary: {
      cPassed: 1, cFailed: 0, cSkipped: 0,
      cSuiteRuntimeError: 0, vsPathSuiteError: []
    }
  })),
  ftGit: jest.fn(() => ({ sRevision: "fixture-revision", bDirty: false }))
};

const fIncrementalFixture = ( sRoot ) => {
  fWriteConcord( sRoot, { coverage: {
    runs: [{ name: "root", directory: "." }], commands_before: [],
    source_directories: [ "src" ], review_file: "review.md"
  }});
  const fWrite = ( sPath, sText ) => {
    const sAbsolute = path.join( sRoot, sPath );
    fs.mkdirSync( path.dirname( sAbsolute ), { recursive: true });
    fs.writeFileSync( sAbsolute, sText );
  };
  fWrite( ".gitignore", "tmp/\n" );
  fWrite( "package.json", JSON.stringify({ name: "fixture", version: "1.0.0" }) );
  fWrite( "specs/one.md", "{#s-aaaaaa <arch} One requirement.\n" );
  fWrite( "src/one.js", "// @implements s-aaaaaa\n// @tested-by #ut-aaaaaa\n"
    + "// #im-aaaaaa\nexports.one = 1;\n" );
  fWrite( "test/one.test.js", "// @proves s-aaaaaa\n"
    + "/* {#ut-aaaaaa} */ test( \"one\", () => {} );\n" );
  fWrite( "test/two.test.js", "/* {#it-bbbbbb} */ test( \"two\", () => {} );\n" );
  const fGit = (...vsArg) => spawnSync( "git", vsArg, {
    cwd: sRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "ignore" ]
  });
  fGit( "init", "-q" );
  fGit( "config", "user.name", "Fixture" );
  fGit( "config", "user.email", "fixture@example.invalid" );
  fGit( "add", "." );
  fGit( "commit", "-qm", "baseline" );
  const ftGit = () => ({
    sRevision: fGit( "rev-parse", "HEAD" ).stdout.trim(), bDirty: false
  });
  const aRunner = {
    ...runner,
    ftGit,
    faConfigRead: () => ({}),
    sFingerprint: "fixture-runner",
    faRunSuite: ( aSuite, sDirRun, vsTestFile ) => {
      fs.mkdirSync( sDirRun, { recursive: true });
      const vsSelected = vsTestFile || [ "test/one.test.js", "test/two.test.js" ];
      vsSelected.forEach(( sPathTest, n ) => {
        fs.writeFileSync( path.join( sDirRun, `rec-fixture-${n}.json` ), JSON.stringify({
          sSuite: "root", sPathTest, bWindow: true,
          vaTest: [{ sName: n === 0 ? "one" : "two", nSourceLine: 2,
            nSourceColumn: 20, avzRaised: {} }],
          aFile: {}, aSummary: { cPassed: 1, cFailed: 0, cSkipped: 0 }
        }));
      });
      return { aSummary: { cPassed: 1, cFailed: 0, cSkipped: 0 } };
    }
  };
  return { aRunner, aCoverage: { vsCommandBefore: [],
    vaRun: [{ sName: "root", sDirRun: ".", sRunner: "jest" }],
    vsDirSource: [ "src" ] } };
};

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-q7f4w2
/* {#ut-r6x1b8} */ test( "a full measurement uses normal suite discovery", () => {
  runner.faRunSuite.mockClear();
  faMapJoined.mockReturnValue({ vaAttributionProblem: [] });
  expect( fzMeasure({
    sDirRoot,
    aConfig: {},
    aCoverage,
    runner,
    fWriteErr: () => {},
    fsTime: () => "fixture-time"
  })).toBe( 0 );
  expect( runner.faRunSuite.mock.calls.map(( aCall ) => aCall[ 2 ]))
    .toEqual([ null, null ]);
});

// @proves s-dokd3g
// @proves s-sb9jpz
// @proves s-il6j8g
// @proves s-q7f4w2
// @proves s-n7ivv6
/* {#ut-gmlce4} */ test( "fzMeasure runs declared suites, writes only under tmp and preserves the last measurement on unresolved calls", () => {
  runner.faRunSuite.mockClear();
  fWriteProtected();
  fs.mkdirSync( path.join( sDirRoot, "tmp", "spec-coverage" ), {
    recursive: true
  });
  const aProtectedBefore = faProtectedSnapshot();
  const fWriteErr = jest.fn();
  faMapJoined.mockReturnValue({ vaAttributionProblem: [] });

  expect( fzMeasure({
    sDirRoot,
    aConfig: {},
    aCoverage,
    runner,
    fWriteErr,
    fsTime: () => "fixture-time"
  })).toBe( 0 );
  expect( runner.faRunSuite.mock.calls.map(([ aSuiteDef ]) => aSuiteDef.sSuite ))
    .toEqual([ "root", "web" ]);
  expect( runner.faRunSuite.mock.calls.map(( aCall ) => aCall[ 2 ]))
    .toEqual([ null, null ]);
  const sProgress = fWriteErr.mock.calls.map(([ s ]) => s).join( "" );
  expect( sProgress ).toContain( "starting suite root (all tests)" );
  expect( sProgress ).toContain( "finished suite root:" );
  expect( sProgress ).toContain( "starting suite web (all tests)" );
  expect( sProgress ).toContain( "finished suite web:" );
  expect( faProtectedSnapshot()).toEqual( aProtectedBefore );

  const sPathMeasurement = path.join(
    sDirRoot, "tmp", "spec-coverage", "measurement.json"
  );
  fs.writeFileSync( sPathMeasurement, "previous measurement\n" );
  faMapJoined.mockReturnValue({ vaAttributionProblem: [{
    sSuite: "root",
    sName: "missing callsite",
    sPathTest: "test/unknown.test.js",
    sReason: "unmapped-callsite"
  }] });

  expect( fzMeasure({
    sDirRoot,
    aConfig: {},
    aCoverage,
    runner,
    fWriteErr,
    fsTime: () => "fixture-time"
  })).toBe( 1 );
  expect( fWriteErr.mock.calls.at( -1 )[ 0 ]).toContain(
    "the root suite did not run to completion (test invocation "
      + "missing callsite in test/unknown.test.js"
  );
  expect( fs.readFileSync( sPathMeasurement, "utf8" ))
    .toBe( "previous measurement\n" );
  expect( faProtectedSnapshot()).toEqual( aProtectedBefore );

  runner.fbCommand.mockReturnValueOnce( false );
  fWriteErr.mockClear();
  expect( fzMeasure({
    sDirRoot,
    aConfig: {},
    aCoverage: { ...aCoverage, vsCommandBefore: [ "npm run build" ] },
    runner,
    fWriteErr,
    fsTime: () => "fixture-time"
  })).toBe( 1 );
  expect( fWriteErr ).toHaveBeenCalledWith(
    expect.stringContaining( "the command npm run build failed" )
  );
  expect( fs.readFileSync( sPathMeasurement, "utf8" ))
    .toBe( "previous measurement\n" );
  runner.faRunSuite.mockReturnValueOnce({
    aSummary: { cPassed: 0, cFailed: 1, cSkipped: 0,
      cSuiteRuntimeError: 0, vsPathSuiteError: [] }
  });
  fWriteErr.mockClear();
  expect( fzMeasure({
    sDirRoot, aConfig: {}, aCoverage, runner, fWriteErr,
    fsTime: () => "fixture-time"
  })).toBe( 1 );
  expect( fWriteErr.mock.calls.at( -1 )[ 0 ]).toContain(
    "the root suite did not run to completion (0 passed, 1 failed, 0 skipped)"
  );
  expect( fs.readFileSync( sPathMeasurement, "utf8" ))
    .toBe( "previous measurement\n" );
  const fRename = jest.spyOn( fs, "renameSync" ).mockImplementationOnce(() => {
    throw new Error( "rename denied" );
  });
  const fRmOriginal = fs.rmSync.bind( fs );
  const fRm = jest.spyOn( fs, "rmSync" ).mockImplementation(( sPath, aOptions ) => {
    if( String( sPath ).endsWith( ".next" )){ throw new Error( "cleanup denied" ); }
    return fRmOriginal( sPath, aOptions );
  });
  try{
    const fWriteErr = jest.fn();
    faMapJoined.mockReturnValue({ vaAttributionProblem: [] });
    expect( fzMeasure({
      sDirRoot, aConfig: {}, aCoverage, runner, fWriteErr,
      fsTime: () => "fixture-time"
    })).toBe( 1 );
    expect( fWriteErr ).toHaveBeenCalledWith(
      expect.stringContaining( "unable to write the completed measurement" )
    );
    expect( fs.readFileSync( sPathMeasurement, "utf8" ))
      .toBe( "previous measurement\n" );
  }
  finally{
    fRename.mockRestore();
    fRm.mockRestore();
  }

  fWriteErr.mockClear();
  expect( fzMeasure({
    sDirRoot, aConfig: {}, aCoverage, runner, fWriteErr,
    fsTime: () => "fixture-time", vsChanged: [ "src/unknown.js" ]
  })).toBe( 0 );
  expect( fWriteErr.mock.calls.map(([ s ]) => s).join( "" ))
    .toContain( "full fallback" );
  expect( JSON.parse( fs.readFileSync( sPathMeasurement, "utf8" ))
    .aIncrementalRun ).toMatchObject({ bComplete: true, bFullFallback: true });

  const sIncrementalRoot = fs.mkdtempSync(
    path.join( sDirRoot, "incremental-fixture-" )
  );
  const { aRunner, aCoverage: aIncrementalCoverage } = fIncrementalFixture(
    sIncrementalRoot
  );
  try{
    expect( faCurrentRunState( sIncrementalRoot, aIncrementalCoverage, {
      ftGit: aRunner.ftGit, faConfigRead: aRunner.faConfigRead,
      sFingerprint: "fixture-runner"
    }).sProblem ).toBeNull();
    faMapJoined.mockReturnValue({ vaAttributionProblem: [] });
    const fWriteErrIncremental = jest.fn();
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time"
    })).toBe( 0 );
    const fSuite = aRunner.faRunSuite;
    fs.appendFileSync( path.join( sIncrementalRoot, "test/one.test.js" ),
      "// modified test input\n" );
    aRunner.faRunSuite = jest.fn(( ...vaArg ) => fSuite( ...vaArg ));
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time", vsChanged: [ "#ut-aaaaaa" ]
    })).toBe( 0 );
    expect( aRunner.faRunSuite ).toHaveBeenCalledWith(
      expect.objectContaining({ sSuite: "root" }), expect.any( String ),
      [ "test/one.test.js" ]
    );
    aRunner.faRunSuite = fSuite;
    fWriteErrIncremental.mockClear();
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time", vsChanged: [ "#s-missing" ]
    })).toBe( 2 );
    expect( fWriteErrIncremental.mock.calls.map(([ s ]) => s).join( "" ))
      .toContain( "unknown tag #s-missing" );
    aRunner.faRunSuite = jest.fn(( ...vaArg ) => fSuite( ...vaArg ));
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time", vsChanged: [ "#s-aaaaaa" ]
    })).toBe( 0 );
    const aReused = JSON.parse( fs.readFileSync(
      path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
    ));
    expect( aReused.aIncrementalRun ).toMatchObject({
      bComplete: true, bFullFallback: false,
      cExecutedSuites: 0, cReusedSuites: 1,
      cExecutedTestFiles: 0, cReusedTestFiles: 2
    });
    expect( fWriteErrIncremental.mock.calls.map(([ s ]) => s).join( "" ))
      .toContain( "incremental" );

    const sPathIncrementalState = path.join( sIncrementalRoot,
      "tmp/spec-coverage/incremental/completed.json" );
    const aState = JSON.parse( fs.readFileSync( sPathIncrementalState, "utf8" ));
    fs.writeFileSync( sPathIncrementalState, JSON.stringify({
      ...aState, bComplete: false
    }));
    aRunner.faRunSuite = (...vaArg) => fSuite( ...vaArg );
    fWriteErrIncremental.mockClear();
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time", vsChanged: [ "#s-aaaaaa" ]
    })).toBe( 0 );
    const aFallback = JSON.parse( fs.readFileSync(
      path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
    ));
    expect( aFallback.aIncrementalRun ).toMatchObject({
      bComplete: true, bFullFallback: true, cExecutedSuites: 1,
      cReusedSuites: 0
    });
    expect( fWriteErrIncremental.mock.calls.map(([ s ]) => s).join( "" ))
      .toContain( "full fallback (no complete reusable coverage baseline)" );

    // An invalid module map makes the current input state unavailable. The
    // executed-unit count must then come from the freshly collected records.
    fs.mkdirSync( path.join( sIncrementalRoot, ".concord" ), {
      recursive: true
    });
    fs.writeFileSync( path.join( sIncrementalRoot,
      ".concord/module-map.json" ), "{}\n" );
    fWriteErrIncremental.mockClear();
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time", vsChanged: [ "#s-aaaaaa" ]
    })).toBe( 0 );
    const aProblemFallback = JSON.parse( fs.readFileSync(
      path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
    ));
    expect( aProblemFallback.aIncrementalRun ).toMatchObject({
      bComplete: true, bFullFallback: true, cExecutedTestUnits: 2
    });
    expect( fWriteErrIncremental.mock.calls.map(([ s ]) => s).join( "" ))
      .toContain( "invalid module-map schema" );
    fs.rmSync( path.join( sIncrementalRoot, ".concord/module-map.json" ), {
      force: true
    });

    const sMeasurementBeforePersistence = fs.readFileSync(
      path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
    );
    const fRename = fs.renameSync.bind( fs );
    const fRenameSpy = jest.spyOn( fs, "renameSync" ).mockImplementation((
      sFrom, sTo
    ) => {
      if( String( sTo ).endsWith( "incremental/completed.json" )){
        throw new Error( "state rename denied" );
      }
      return fRename( sFrom, sTo );
    });
    try{
      fWriteErrIncremental.mockClear();
      expect( fzMeasure({
        sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
        runner: aRunner, fWriteErr: fWriteErrIncremental,
        fsTime: () => "fixture-time"
      })).toBe( 1 );
      expect( fWriteErrIncremental.mock.calls.map(([ s ]) => s).join( "" ))
        .toContain( "unable to atomically persist completed test and coverage records" );
      expect( fs.readFileSync(
        path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
      )).toBe( sMeasurementBeforePersistence );
    }
    finally{ fRenameSpy.mockRestore(); }

    const sMeasurementBeforeRun = fs.readFileSync(
      path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
    );
    const sPathTest = path.join( sIncrementalRoot, "test/one.test.js" );
    fs.appendFileSync( sPathTest, "// edit before incremental run\n" );
    aRunner.faRunSuite = () => {
      fs.appendFileSync( sPathTest, "// edit during incremental run\n" );
      return { aSummary: { cPassed: 1, cFailed: 0, cSkipped: 0 }};
    };
    fWriteErrIncremental.mockClear();
    expect( fzMeasure({
      sDirRoot: sIncrementalRoot, aConfig: {}, aCoverage: aIncrementalCoverage,
      runner: aRunner, fWriteErr: fWriteErrIncremental,
      fsTime: () => "fixture-time", vsChanged: [ "test/one.test.js" ]
    })).toBe( 1 );
    expect( fWriteErrIncremental.mock.calls.map(([ s ]) => s).join( "" ))
      .toContain( "project inputs changed while tests were running" );
    expect( fs.readFileSync(
      path.join( sIncrementalRoot, "tmp/spec-coverage/measurement.json" ), "utf8"
    )).toBe( sMeasurementBeforeRun );
  }
  finally{
    fs.rmSync( sIncrementalRoot, { recursive: true, force: true });
  }
});
