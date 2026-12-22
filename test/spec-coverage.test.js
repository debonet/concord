"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { pathToFileURL } = require( "url" );
const crypto = require( "crypto" );
const { createInstrumenter } = require( "istanbul-lib-instrument" );
const { SourceMapGenerator } = require( "source-map" );
const { fzMain, fzMeasureAndReport } = require(
  "../modules/module-df1928771e9f36ba/scripts/spec-coverage.js"
);
const { fzWriteMapFile } = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-query.js" );
const {
  faMapFile, faReview, fsReport, fsSid, fsFile
} = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-map.js" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
const SpecCoverageReporter = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-reporter.js" );
const {
  fsPathWindow, fxJsonRead, faRecordForResult, fxMapForSource, SourceIndex,
  LineUnits, fvaPosStmtForSource, fbPathInScope
} = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-collect.js" );
const {
  sKeyTest, fsPathSpawnLog, fsDirV8ForTest, fvzCount, favzSnapshot, favzRaised,
  fvnLineFrameForStack, fvaSourcePositionFrameForStack
} = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-window.js" );
const { TestWindows } = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-window-tracker.js" );
const { ConfigReader } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/concord-config.js" );
const {
  fWrappedCallback, sKeyHits, fRecord, faSnapshot, faRaisedForCallsite
} = require(
  "../modules/module-df1928771e9f36ba/scripts/spec-coverage-context.js"
);
const {
  createTransformer, faOutputForResult
} = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-transform.js" );
const {
  faConfigForSuite, fsHashForRegion, SuiteRunner, faMeasurementForRecords,
  fsEnvironmentResolved, fsPathModuleResolved, fvsUntracedBashCommand
} = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-measure.js" );
const {
  ChildCoverage, fvaScriptForDump, fvzCountForOffsets
} = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-v8.js" );
const { spawnSync } = require( "child_process" );
const {
  sPathSpecCoverage, aCoverageFixture, fWriteConcord
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sCommandBuild = "npm run build:web";
const sDirBase = path.join(
  sDirRepo, "tmp", "spec-coverage-fixture-" + process.pid
);
const sTime = "2026-10-11T12:00:00.000Z";
let cFixture = 0;
let sDir = null;

const sSpecAlpha = [
  "# Alpha",
  "",
  "## Rules",
  "",
  "* {#s-aaaaa1} Alpha adds two numbers.",
  "* {#s-rootaa} Alpha is arithmetic.",
  "* {#s-concl1 <s-rootaa} Alpha doubles a number.",
  "* {#s-nottst} Alpha never fails.",
  "* {#s-dupdup} One place.",
  "* {#s-dupdup} Another place.",
  ""
].join( "\n" );

const sSourceAlpha = [
  "\"use strict\";",
  "",
  "const fzSum = ( zA, zB ) => {",
  "  const z = zA + zB;",
  "  return z;",
  "};",
  "",
  "const fzDouble = ( z ) => {",
  "  return z * 2;",
  "};",
  "",
  "const fzUnused = ( z ) => {",
  "  const zT = z - 1;",
  "  return zT * 3;",
  "};",
  "",
  "const fzPlain = ( z ) => {",
  "  return z + 100;",
  "};",
  "",
  "module.exports = { fzSum, fzDouble, fzUnused, fzPlain };",
  ""
].join( "\n" );

const sSourceNever = [
  "\"use strict\";",
  "",
  "const fzNever = () => {",
  "  return 7;",
  "};",
  "",
  "module.exports = { fzNever };",
  ""
].join( "\n" );

const sSourceSmall = "module.exports = { z: 1 };\n";

const sTestAlpha = [
  "// @spec specs/alpha.md",
  "\"use strict\";",
  "const { fzSum, fzDouble } = require( \"../src/alpha.js\" );",
  "// @proves s-aaaaa1@0000000",
  "test( \"alpha-sum-case — adds\", () => {",
  "  expect( fzSum( 1, 2 )).toBe( 3 );",
  "});",
  "// @proves s-concl1@0000000",
  "test( \"doubles\", () => {",
  "  expect( fzDouble( 2 )).toBe( 4 );",
  "});",
  ""
].join( "\n" );

const sTestPlain = [
  "// @spec specs/alpha.md",
  "const { fzPlain } = require( \"../src/alpha.js\" );",
  "test( \"plain adds a hundred\", () => {",
  "  expect( fzPlain( 1 )).toBe( 101 );",
  "});",
  ""
].join( "\n" );

const sTestPlainLinked = sTestPlain.replace(
  "test( \"plain", "// @proves s-aaaaa1@0000000\ntest( \"plain"
);

const sTestUnused = [
  "// @spec specs/alpha.md",
  "const { fzUnused } = require( \"../src/alpha.js\" );",
  "test( \"unused now runs\", () => {",
  "  expect( fzUnused( 1 )).toBe( 0 );",
  "});",
  ""
].join( "\n" );

const vsNeedleLoad = [ "\"use strict\"", "const fz", "module.exports" ];

const aFileUnusedRun = {
  sPathTest: "test/unused.test.js",
  vsLoad: vsNeedleLoad,
  vaTest: [{
    sName: "unused now runs",
    sCall: "test( \"unused",
    vsHit: [ "const zT", "return zT" ]
  }]
};

const faFakeDefault = () => ({
  root: {
    aCount: { cPassed: 3, cFailed: 0, cSkipped: 1 },
    vaFile: [
      {
        sPathTest: "test/alpha.test.js",
        vsLoad: vsNeedleLoad,
        vaTest: [
          {
            sName: "alpha-sum-case — adds",
            sCall: "test( \"alpha-sum-case",
            vsHit: [ "const z = zA", "return z;" ]
          },
          {
            sName: "doubles",
            sCall: "test( \"doubles",
            vsHit: [ "return z * 2" ]
          }
        ]
      },
      {
        sPathTest: "test/plain.test.js",
        vsLoad: vsNeedleLoad,
        vaTest: [{
          sName: "plain adds a hundred",
          sCall: "test( \"plain",
          vsHit: [ "return z + 100" ]
        }]
      }
    ]
  },
  web: { aCount: { cPassed: 0, cFailed: 0, cSkipped: 0 }, vaFile: []}
});

const fsPathAbs = ( sPathRel ) => path.join( sDir, sPathRel );

const fsRead = ( sPathRel ) => fs.readFileSync( fsPathAbs( sPathRel ), "utf8" );

const fWrite = ( sPathRel, sText ) => {
  fs.mkdirSync( path.dirname( fsPathAbs( sPathRel )), { recursive: true });
  fs.writeFileSync( fsPathAbs( sPathRel ), sText );
};

const fvnLineMatching = ( sText, vsNeedle ) => sText.split( "\n" )
  .map(( sLine, n ) => vsNeedle.some(( s ) => sLine.includes( s )) ? n + 1 : 0 )
  .filter(( n ) => n > 0 );

const fnLineOf = ( sText, sNeedle ) => (
  fvnLineMatching( sText, [ sNeedle ])[ 0 ]
);

const fnColumnOf = ( sText, sNeedle ) => {
  const nLine = fnLineOf( sText, sNeedle );
  const sSourceLine = nLine === undefined
    ? ""
    : sText.split( "\n" )[ nLine - 1 ];
  return nLine === undefined ? null : sSourceLine.indexOf( sNeedle ) + 1;
};

const faCoverageEmpty = ( sPathAbs ) => {
  const instrumenter = createInstrumenter({ compact: false });
  instrumenter.instrumentSync( fs.readFileSync( sPathAbs, "utf8" ), sPathAbs );
  return instrumenter.lastFileCoverage();
};

const fcovBundleRun = ( sPathRel ) => {
  const sPathAbs = fsPathAbs( sPathRel );
  const aFileCov = faCoverageEmpty( sPathAbs );
  Object.keys( aFileCov.s ).forEach(( sKey ) => { aFileCov.s[ sKey ] = 1;});
  return { [ sPathAbs ]: aFileCov };
};

const fvnStmtOnLines = ( aFileCov, vnLine ) => (
  Object.values( aFileCov.statementMap )
    .map(( aLoc, n ) => vnLine.includes( aLoc.start.line ) ? n : -1 )
    .filter(( n ) => n >= 0 )
);

class FakeRunner {
  constructor( aFake ){
    this.aFake = aFake;
    this.vsCall = [];
  }

  fbCommand( sCommand ){
    this.vsCall.push( sCommand );
    return true;
  }

  fRunFile( reporter, sDirRun, aFile ){
    const sPathTestAbs = fsPathAbs( aFile.sPathTest );
    const sTextTest = fs.existsSync( sPathTestAbs )
      ? fsRead( aFile.sPathTest )
      : "";
    const sPathSrc = fsPathAbs( "src/alpha.js" );
    const sTextSrc = fsRead( "src/alpha.js" );
    const aFileCov = faCoverageEmpty( sPathSrc );
    const vnLoad = fvnStmtOnLines(
      aFileCov, fvnLineMatching( sTextSrc, aFile.vsLoad )
    );
    const vaTest = aFile.vaTest.map(( aTest, nKey ) => {
      const vnStmt = fvnStmtOnLines(
        aFileCov, fvnLineMatching( sTextSrc, aTest.vsHit )
      );
      vnStmt.forEach(( n ) => { aFileCov.s[ n ] += 1;});
      return {
        sName: aTest.sName,
        nKey,
        nSourceLine: aTest.nSourceLine === undefined
          ? fnLineOf( sTextTest, aTest.sCall ) ?? null
          : aTest.nSourceLine,
        nSourceColumn: aTest.nSourceColumn === undefined
          ? fnColumnOf( sTextTest, aTest.sCall )
          : aTest.nSourceColumn,
        bAttributionIncomplete: aTest.bAttributionIncomplete === true,
        vnLineFrame: aTest.vnLineFrame === undefined
          ? [ fnLineOf( sTextTest, aTest.sCall ) ]
          : aTest.vnLineFrame,
        avzRaised: { [ sPathSrc ]: vnStmt.flatMap(( n ) => [ n, 1 ]) }
      };
    });
    vnLoad.forEach(( n ) => { aFileCov.s[ n ] += 1;});
    fs.writeFileSync(
      fsPathWindow( sDirRun, sPathTestAbs ), JSON.stringify({ vaTest })
    );
    fs.writeFileSync(
      fsPathSpawnLog( sDirRun, sPathTestAbs ),
      JSON.stringify({ vaSpawn: aFile.vaSpawn || []})
    );
    reporter.onTestResult( {}, {
      testFilePath: sPathTestAbs,
      coverage: {
        [ sPathSrc ]: aFileCov,
        ...( aFile.sPathBundle ? fcovBundleRun( aFile.sPathBundle ) : {})
      }
    });
  }

  faRunSuite( aSuiteDef, sDirRun ){
    this.vsCall.push( aSuiteDef.sSuite );
    const aSuite = this.aFake[ aSuiteDef.sSuite ];
    if( aSuite.bCrash ){ return { xStatus: 1, aSummary: null };}
    const reporter = new SpecCoverageReporter( {}, {
      sDirRun, sDirRoot: sDir, sSuite: aSuiteDef.sSuite
    });
    aSuite.vaFile.forEach(( aFile ) => (
      this.fRunFile( reporter, sDirRun, aFile )
    ));
    reporter.onRunComplete( new Set(), {
      numPassedTests: aSuite.aCount.cPassed,
      numFailedTests: aSuite.aCount.cFailed,
      numPendingTests: aSuite.aCount.cSkipped,
      numTodoTests: 0,
      numRuntimeErrorTestSuites: aSuite.cRuntimeError || 0,
      wasInterrupted: Boolean( aSuite.bInterrupted ),
      testResults: ( aSuite.vsPathError || []).map(( sPath ) => ({
        testFilePath: sPath, testExecError: { message: "boom" }
      }))
    });
    return {
      xStatus: 0, aSummary: fxJsonRead( path.join( sDirRun, "summary.json" ))
    };
  }

  ftGit(){
    return { sRevision: "abc1234def", bDirty: true };
  }
}

class ThrowingRunner {
  fbCommand(){ throw new Error( "a query ran a command" );}
  faRunSuite(){ throw new Error( "a query ran a suite" );}
  ftGit(){ throw new Error( "a query read git" );}
}

const faRun = ( vsArg, runner ) => {
  let sOut = "";
  let sErr = "";
  const z = fzMain(
    vsArg,
    sDir,
    ( s ) => { sOut += s;},
    ( s ) => { sErr += s;},
    { runner: runner || new ThrowingRunner(), fsTime: () => sTime }
  );
  return { z, sOut, sErr };
};

const faMeasure = ( aFake ) => faRun(
  [], new FakeRunner( aFake || faFakeDefault())
);

const fvsSection = ( sOut, sHeadingStart ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( s ) => s.startsWith( sHeadingStart ));
  const nEnd = vsLine.findIndex(( s, n ) => (
    n > nStart && /^\S/.test( s ) && !s.startsWith( sHeadingStart )
  ));
  return vsLine.slice( nStart + 1, nEnd < 0 ? vsLine.length : nEnd )
    .filter(( s ) => s !== "" );
};

const fvsGroup = ( sOut, sGroupStart ) => {
  const vsSection = fvsSection( sOut, "(a) Uncovered" );
  const nStart = vsSection.findIndex(( s ) => (
    s.startsWith( "  " + sGroupStart )
  ));
  const nEnd = vsSection.findIndex(( s, n ) => (
    n > nStart && /^ {2}\S/.test( s )
  ));
  return vsSection.slice( nStart + 1, nEnd < 0 ? vsSection.length : nEnd );
};

const faMapRead = () => fxJsonRead( fsPathAbs( "tmp/spec-coverage/map.json" ));




const faSetupForInstrumentedTest = () => {
  let aTracker;
  jest.isolateModules(() => {
    aTracker = require( "../modules/module-df1928771e9f36ba/scripts/spec-coverage-window-tracker.js" );
  });
  return aTracker;
};

const faRegionAt = ( aMap, sPath, nFirst ) => {
  const aRegion = aMap.vaRegion.find(( a ) => (
    a.sPath === sPath && a.nFirst === nFirst
  ));
  const aAttribution = aMap.vaAttribution[ aRegion.nAttribution ];
  return {
    sPath: aRegion.sPath,
    nFirst: aRegion.nFirst,
    nLast: aRegion.nLast,
    bStale: aRegion.bStale,
    vsTest: aAttribution.vnTest.map(( n ) => aMap.vsTest[ n ]),
    vsIdStmt: aAttribution.vsIdStmt,
    vsOwner: aAttribution.vsOwner
  };
};

const fsRangeUnused = () => {
  const sText = fsRead( "src/alpha.js" );
  return "src/alpha.js:" + fnLineOf( sText, "const zT" ) + "-"
    + fnLineOf( sText, "return zT" );
};

const fsHashUnused = () => {
  const sText = fsRead( "src/alpha.js" );
  return fsHashForRegion(
    sText.split( "\n" ),
    fnLineOf( sText, "const zT" ),
    fnLineOf( sText, "return zT" )
  );
};

// @proves s-igoasz
/* {#it-u1rb52} */ test( "a source whose comment names an unreadable source map has no map", () => {
  const sText = "const value = 1;\n//# sourceMappingURL=missing.map\n";
  const sPath = fsPathAbs( "src/missing-map.js" );
  fWrite( "src/missing-map.js", sText );
  expect( fxMapForSource( sText, sPath )).toBe( null );
});

// @proves s-m3tqg6
/* {#it-i5sd50} */ test( "an in-scope source carrying an inline map is attributed in its own "
  + "line numbering", () => {
  const sPathRel = "src/inline-map.js";
  const sPathAbs = fsPathAbs( sPathRel );
  const generator = new SourceMapGenerator({ file: "inline-map.js" });
  generator.addMapping({
    generated: { line: 1, column: 14 },
    original: { line: 3, column: 14 },
    source: "inline-map.js"
  });
  const sMap = Buffer.from( generator.toString(), "utf8" ).toString( "base64" );
  const sText = [ "// a header", "", "const value = 1;",
    "//# sourceMappingURL=data:application/json;base64," + sMap, ""
  ].join( "\n" );
  fWrite( sPathRel, sText );
  const index = new SourceIndex();
  expect( Array.from( index.fasPos( sPathAbs ))).toContain( "3:14" );
  const aRecord = faRecordForResult({
    sDirRoot: sDir,
    sSuite: "root",
    sPathTest: fsPathAbs( "test/inline.test.js" ),
    aCoverage: { [ sPathAbs ]: {
      statementMap: { 0: { start: { line: 1, column: 14 }}},
      s: { 0: 1 },
      inputSourceMap: generator.toJSON()
    }},
    aWindow: null,
    index
  });
  expect( aRecord.aFile ).toEqual(expect.objectContaining({
    [ sPathRel ]: { vnLine: [ 3 ], avnUnitForLine: { 3: [ -1 ]}}
  }));
});



// @proves s-ddknwk
// @proves s-ujk1xp
/* {#it-3iqwvs} */ test( "the same unmeasured command started by two tests names both tests", () => {
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [ "test/a.test.js", "test/b.test.js" ].map(( sPathTest ) => ({
      sSuite: "root", sPathTest, vaTest: [], aFile: {},
      vaUnmeasured: [{ sKind: "node", sText: "node child.js", vnUnit: [ 0 ] }]
    })),
    avsTextForPath: new Map(), aSuite: {},
    aGit: { sRevision: "r", bDirty: false }, sTime: "t"
  });
  expect( aMeasurement.vaUnmeasured ).toEqual([{
    sKind: "node", sText: "node child.js", vnUnit: [ 1, 2 ]
  }]);
});




// @proves s-poh5ca
// @proves s-m3tqg6
/* {#it-bccvt4} */ test( "a transformer that shifts source lines can provide a source map", async () => {
  const aMap = new SourceMapGenerator({ file: "shift.js" });
  aMap.addMapping({
    generated: { line: 2, column: 0 },
    original: { line: 1, column: 0 },
    source: "src/shift.js"
  });
  fWrite( "shift-transform-map.js", [
    "module.exports = {",
    "  processAsync( sSource ){ return { code: '\\n' + sSource, map: "
      + JSON.stringify( aMap.toJSON()) + " }; },",
    "};",
    ""
  ].join( "\n" ));
  const transformer = await createTransformer({
    sPathInner: fsPathAbs( "shift-transform-map.js" ), xConfigInner: {}
  });
  const aResult = await transformer.processAsync( "const value = 1;\n",
    fsPathAbs( "src/shift.js" ), {
      instrument: false,
      config: { rootDir: sDir },
      configString: "fixture"
    }
  );
  expect( aResult.code ).toBe( "\nconst value = 1;\n" );
  expect( aResult.map ).toEqual( aMap.toJSON() );
  fWrite( "src/shift.js", "const value = 1;\n" );
  const aRecord = faRecordForResult({
    sDirRoot: sDir,
    sSuite: "root",
    sPathTest: fsPathAbs( "test/shift.test.js" ),
    aCoverage: { [ fsPathAbs( "src/shift.js" ) ]: {
      statementMap: { 0: { start: { line: 2, column: 0 }}},
      s: { 0: 1 },
      inputSourceMap: aResult.map
    }},
    aWindow: null,
    index: new SourceIndex()
  });
  expect( aRecord.aFile[ "src/shift.js" ]).toEqual({
    vnLine: [ 1 ], avnUnitForLine: { 1: [ -1 ]}
  });
});

// @proves s-q0tjx6
// @proves s-ybkabd
/* {#it-2jl1rm} */ test( "async transformer processing and cache keys are used", async () => {
  fWrite( "async-transform.js", [
    "module.exports = {",
    "  async processAsync( sSource ){ return { code: sSource }; },",
    "  async getCacheKeyAsync(){ return 'async-key'; }",
    "};",
    ""
  ].join( "\n" ));
  const transformer = await createTransformer({
    sPathInner: fsPathAbs( "async-transform.js" ), xConfigInner: {}
  });
  const aOptions = {
    instrument: false,
    config: { rootDir: sDirRepo },
    configString: "fixture"
  };
  expect( await transformer.processAsync(
    "const value = 1;\n", fsPathAbs( "src/async.js" ), aOptions
  )).toEqual({ code: "const value = 1;\n", map: null });
  expect( await transformer.getCacheKeyAsync(
    "const value = 1;\n", fsPathAbs( "src/async.js" ), aOptions
  )).toMatch( /^[0-9a-f]{40}$/ );

  expect(() => transformer.process(
    "const value = 1;\n", fsPathAbs( "src/async.js" ), aOptions
  )).toThrow( /requires Jest's async transform path/ );

  const aInstrumented = await transformer.processAsync(
    "const value = 1;\n", fsPathAbs( "src/async.js" ), {
      ...aOptions,
      instrument: true
    }
  );
  expect( aInstrumented.code ).toContain( "__concordCoverageRecord" );
});

// @proves s-yu6zbr
/* {#it-fcrto6} */ test( "the suite runner records the revision and dirty state returned by git", () => {
  const vaCall = [];
  const fxGit = ( sCommand, vsArg, aOptions ) => {
    vaCall.push({ sCommand, vsArg, aOptions });
    return { stdout: vsArg[ 0 ] === "rev-parse" ? "abc123\n" : " M file\n" };
  };
  expect( new SuiteRunner( sDir, () => {}, fxGit ).ftGit()).toEqual({
    sRevision: "abc123", bDirty: true
  });
  expect( vaCall.map(( aCall ) => [ aCall.sCommand, aCall.vsArg ])).toEqual([
    [ "git", [ "rev-parse", "HEAD" ]],
    [ "git", [ "status", "--porcelain" ]]
  ]);
  expect( vaCall.every(( aCall ) => aCall.aOptions.cwd === sDir)).toBe( true );
});

// @proves s-yu6zbr
/* {#it-dzycwa} */ test( "the suite runner treats absent git output as a clean empty revision", () => {
  expect( new SuiteRunner( sDir, () => {}, () => ({})).ftGit()).toEqual({
    sRevision: "", bDirty: false
  });
});

// @proves s-t0k0n2
/* {#it-l5xwgs} */ test( "a record without unmeasured entries contributes none", () => {
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [{
      sSuite: "root", sPathTest: "test/legacy.test.js", vaTest: [],
      aFile: {
        "src/alpha.js": { vnLine: [], avnUnitForLine: { 1: [ -1 ]}}
      }
    }],
    avsTextForPath: new Map([[ "src/alpha.js", "const value = 1;\n" ]]),
    aSuite: {}, aGit: { sRevision: "r", bDirty: false }, sTime: "t"
  });
  expect( aMeasurement.vaUnmeasured ).toEqual([]);
  expect( aMeasurement.vaRegion ).toEqual([
    expect.objectContaining({
      sPath: "src/alpha.js", nFirst: 1, nLast: 1, vnUnit: [ 0 ]
    })
  ]);
});

// @proves s-t0k0n2
/* {#it-0i8gq1} */ test( "the per-test window setup can create its tracker", () => {
  const windows = new TestWindows();
  windows.sDirRun = sDir;
  expect( windows.sDirRun ).toBe( sDir );
  expect( windows.avzBefore ).toEqual({});
  expect( windows.vaTest ).toEqual([]);
  expect( windows.sPathTest ).toBe( null );
});

// @proves s-t0k0n2
/* {#it-2ebl5q} */ test( "coverage windows count statements and report only positive deltas", () => {
  expect( fvzCount({ s: { 0: 2, 1: 0, 2: 7 } })).toEqual([ 2, 0, 7 ]);
  const before = favzSnapshot({
    "src/a.js": { s: { 0: 1, 1: 4 } },
    "src/b.js": { s: { 0: 0 }}
  });
  const after = favzSnapshot({
    "src/a.js": { s: { 0: 1, 1: 6, 2: 2 } },
    "src/b.js": { s: { 0: 0 }}
  });
  expect( favzRaised( before, after )).toEqual({ "src/a.js": [ 1, 2, 2, 2 ]});
  expect( favzRaised({}, { "src/new.js": [ 1, 0 ]})).toEqual({
    "src/new.js": [ 0, 1 ]
  });
});

// @proves s-t0k0n2
/* {#it-uey5in} */ test( "coverage windows retain only stack frames in the test file", () => {
  const sPathTest = path.join( sDir, "test", "window.test.js" );
  const sStack = [
    "Error: test failure",
    `    at test body (${sPathTest}:17:9)`,
    "    at helper (/outside/helper.js:3:2)",
    `    at another frame (${sPathTest}:22:4)`
  ].join( "\n" );
  expect( fvnLineFrameForStack( sStack, sPathTest )).toEqual([ 17, 22 ]);
  expect( fvaSourcePositionFrameForStack( sStack, sPathTest )).toEqual([
    { nLine: 17, nColumn: 9 },
    { nLine: 22, nColumn: 4 }
  ]);
  expect( fvnLineFrameForStack( "no frames", sPathTest )).toEqual([]);
  expect( fvaSourcePositionFrameForStack( "no frames", sPathTest ))
    .toEqual([]);
});

// @proves s-t0k0n2
/* {#it-1hb33w} */ test( "source hit maps report only positive per-test deltas", () => {
  const aCallsite = { nLine: 7654321, nColumn: 9 };
  const fRecordForTest = fWrappedCallback(
    () => fRecord( "src/context-hit.js", 0 ), aCallsite
  );
  const aBefore = faSnapshot();

  fRecordForTest();

  expect( faRaisedForCallsite( aBefore, aCallsite )).toEqual({
    "src/context-hit.js": [ 0, 1 ]
  });
  const aAfter = faSnapshot();
  expect( faRaisedForCallsite( aAfter, aCallsite )).toEqual({});
});



// @proves s-ztq1ar
/* {#it-rf4z9k} */ test( "a normal test event opens and closes without an async stack", () => {
  const { TestWindows: TestWindowsInstrumented } =
    faSetupForInstrumentedTest();
  const windows = new TestWindowsInstrumented();
  windows.fEvent({ name: "test_fn_start", test: {} });
  expect( windows.sPathTest ).toBe( expect.getState().testPath );

  windows.fEvent({ name: "test_fn_success", test: {} });

  expect( windows.vaTest ).toHaveLength( 1 );
  expect( windows.vaTest[ 0 ]).toMatchObject({
    vnLineFrame: [],
    nSourceLine: null,
    nSourceColumn: null,
    bAttributionIncomplete: false
  });
});

// @proves s-ztq1ar
/* {#it-p6wg87} */ test( "ordinary test windows exclude hooks but reject untracked body source", () => {
  const windows = new TestWindows();
  const sPathTest = expect.getState().testPath;
  const sPathCoverage = path.join( sDir, "src", "window.js" );
  const aCoverageBefore = globalThis.__coverage__;
  const aHitsBefore = globalThis[ sKeyHits ];
  const sCircusKey = Object.getOwnPropertySymbols( globalThis )
    .find(( x ) => x.description === "JEST_STATE_SYMBOL");
  const aTestState = sCircusKey === undefined
    ? undefined
    : globalThis[ sCircusKey ];
  const nKeyBefore = globalThis[ Symbol.for( sKeyTest )];
  const aCircusState = aTestState && aTestState.currentlyRunningTest;
  try {
    windows.sDirRun = sDir;
    globalThis.__coverage__ = { [ sPathCoverage ]: { s: { 0: 2, 1: 0 }} };
    globalThis[ sKeyHits ] = {
      faHitsForCallsite: () => ({})
    };
    globalThis[ Symbol.for( sKeyTest )] = 31;
    const aTest = {
      name: "body source without callsite hits",
      asyncError: { stack: `Error\n at body (${sPathTest}:451:3)` }
    };
    globalThis[ sCircusKey ] = {
      currentlyRunningTest: aTest
    };
    windows.fEvent({ name: "test_start", test: aTest });
    globalThis.__coverage__[ sPathCoverage ].s[ 0 ] = 3;
    windows.fEvent({ name: "test_fn_start", test: aTest });
    globalThis.__coverage__[ sPathCoverage ].s[ 1 ] = 2;
    windows.fEvent({ name: "test_fn_success", test: aTest });
    expect( windows.vaTest ).toEqual([{
      sName: expect.getState().currentTestName,
      nKey: 31,
      vnLineFrame: [ 451 ],
      nSourceLine: 451,
      nSourceColumn: 3,
      bAttributionIncomplete: true,
      avzRaised: {}
    }]);
    windows.fWrite();
    expect( JSON.parse( fs.readFileSync(
      fsPathWindow( sDir, sPathTest ), "utf8"
    ))).toEqual({ vaTest: windows.vaTest });
  }
  finally {
    if( aCoverageBefore === undefined ){ delete globalThis.__coverage__; }
    else { globalThis.__coverage__ = aCoverageBefore;}
    if( aHitsBefore === undefined ){ delete globalThis[ sKeyHits ];}
    else { globalThis[ sKeyHits ] = aHitsBefore;}
    if( nKeyBefore === undefined ){ delete globalThis[ Symbol.for( sKeyTest )];}
    else { globalThis[ Symbol.for( sKeyTest )] = nKeyBefore;}
    if( aTestState === undefined ){ delete globalThis[ sCircusKey ];}
    else {
      globalThis[ sCircusKey ] = aTestState;
      aTestState.currentlyRunningTest = aCircusState;
    }
  }
});

// @proves s-ztq1ar
/* {#it-xkao5b} */ test( "a hook-only source delta sits outside the ordinary test window", () => {
  const windows = new TestWindows();
  const sPathTest = expect.getState().testPath;
  const sPathCoverage = path.join( sDir, "src", "hook.js" );
  const aCoverageBefore = globalThis.__coverage__;
  const aHitsBefore = globalThis[ sKeyHits ];
  const sCircusKey = Object.getOwnPropertySymbols( globalThis )
    .find(( x ) => x.description === "JEST_STATE_SYMBOL");
  const aTestState = sCircusKey === undefined
    ? undefined
    : globalThis[ sCircusKey ];
  const aCircusState = aTestState && aTestState.currentlyRunningTest;
  try {
    windows.sDirRun = sDir;
    globalThis.__coverage__ = { [ sPathCoverage ]: { s: { 0: 0 }} };
    globalThis[ sKeyHits ] = { faHitsForCallsite: () => ({}) };
    const aTest = {
      name: "body with no source",
      asyncError: { stack: `Error\n at body (${sPathTest}:452:3)` }
    };
    globalThis[ sCircusKey ] = { currentlyRunningTest: aTest };
    windows.fEvent({ name: "test_start", test: aTest });
    globalThis.__coverage__[ sPathCoverage ].s[ 0 ] = 1;
    windows.fEvent({ name: "test_fn_start", test: aTest });
    windows.fEvent({ name: "test_fn_success", test: aTest });
    expect( windows.vaTest[ 0 ]).toMatchObject({
      nSourceLine: 452,
      nSourceColumn: 3,
      bAttributionIncomplete: false,
      avzRaised: {}
    });
  }
  finally {
    if( aCoverageBefore === undefined ){ delete globalThis.__coverage__; }
    else { globalThis.__coverage__ = aCoverageBefore;}
    if( aHitsBefore === undefined ){ delete globalThis[ sKeyHits ];}
    else { globalThis[ sKeyHits ] = aHitsBefore;}
    if( aTestState === undefined ){ delete globalThis[ sCircusKey ];}
    else {
      globalThis[ sCircusKey ] = aTestState;
      aTestState.currentlyRunningTest = aCircusState;
    }
  }
});

// @proves s-ztq1ar
/* {#it-j3y9kh} */ test( "a test window without Circus state writes an empty frame list", () => {
  const windows = new TestWindows();
  const sPathTest = expect.getState().testPath;
  const sCircusKey = Object.getOwnPropertySymbols( globalThis )
    .find(( x ) => x.description === "JEST_STATE_SYMBOL");
  const aCircusDescriptor = Object.getOwnPropertyDescriptor(
    globalThis, sCircusKey
  );
  const nKeyBefore = globalThis[ Symbol.for( sKeyTest )];
  const aCoverageBefore = globalThis.__coverage__;
  const fxGetStateBefore = expect.getState;
  try {
    globalThis.__coverage__ = undefined;
    expect.getState = () => ({
      ...fxGetStateBefore(), currentTestName: ""
    });
    if( sCircusKey !== undefined ){
      delete globalThis[ sCircusKey ];
    }
    delete globalThis[ Symbol.for( sKeyTest )];
    windows.sDirRun = sDir;
    windows.fClose();
    expect( windows.vaTest ).toEqual([{
      sName: "",
      nKey: null,
      vnLineFrame: [],
      nSourceLine: null,
      nSourceColumn: null,
      bAttributionIncomplete: false,
      avzRaised: {}
    }]);
    windows.fWrite();
    expect( JSON.parse( fs.readFileSync(
      fsPathWindow( sDir, sPathTest ), "utf8"
    ))).toEqual({ vaTest: windows.vaTest });
  }
  finally {
    if( sCircusKey !== undefined ){
      Object.defineProperty( globalThis, sCircusKey, aCircusDescriptor );
    }
    if( nKeyBefore === undefined ){ delete globalThis[ Symbol.for( sKeyTest )];}
    else { globalThis[ Symbol.for( sKeyTest )] = nKeyBefore;}
    if( aCoverageBefore === undefined ){ delete globalThis.__coverage__;}
    else { globalThis.__coverage__ = aCoverageBefore;}
    expect.getState = fxGetStateBefore;
  }
});


// @proves s-3afft9
/* {#it-tep3n4} */ test( "a malformed V8 file URL contributes no child coverage", () => {
  const index = { fxMap(){ throw new Error( "malformed URL must be skipped" );} };
  expect(() => new ChildCoverage( sDir, sDir, index ).fAddScript(
    {}, { url: "file://%ZZ", functions: [] }, 0
  )).not.toThrow();
});

// @proves s-3afft9
/* {#it-8flymc} */ test( "a V8 URL whose source is unavailable contributes no coverage", () => {
  const units = new LineUnits();
  const sPathMissing = path.join( sDir, "src", "removed-before-collection.js" );
  new ChildCoverage( sDir, sDir, new SourceIndex() ).fAddScript(
    units,
    { url: pathToFileURL( sPathMissing ).href, functions: [] },
    0
  );
  expect( units.aasnForPath.size ).toBe( 0 );
});

// @proves s-3afft9
/* {#it-zx9p1w} */ test( "a concurrent test with a source identity and no hit deltas does not borrow aggregate coverage", () => {
  const windows = new TestWindows();
  const aHitsBefore = globalThis[ sKeyHits ];
  const aCoverageBefore = globalThis.__coverage__;
  const fCallback = fWrappedCallback(() => {}, {
    nLine: 451,
    nColumn: 2
  });
  try {
    globalThis[ sKeyHits ] = {
      faSnapshot: () => new Map(),
      faHitsForCallsite: () => ({})
    };
    globalThis.__coverage__ = { "src/concurrent.js": { s: { 0: 9 }} };
    const aTest = {
      name: "overlap",
      concurrent: true,
      fn: fCallback,
      asyncError: { stack: "Error" }
    };
    windows.fEvent({ name: "test_start", test: aTest });
    windows.fEvent({ name: "test_done", test: aTest });
    expect( windows.vaTest[ 0 ].nSourceLine ).toBe( 451 );
    expect( windows.vaTest[ 0 ].nSourceColumn ).toBe( 2 );
    expect( windows.vaTest[ 0 ].avzRaised ).toEqual({});
  }
  finally {
    if( aHitsBefore === undefined ){
      delete globalThis[ sKeyHits ];
    }
    else{
      globalThis[ sKeyHits ] = aHitsBefore;
    }
    if( aCoverageBefore === undefined ){ delete globalThis.__coverage__;}
    else{ globalThis.__coverage__ = aCoverageBefore;}
  }
});




// @proves s-2hdwqq
/* {#it-b0en9n} */ test( "malformed V8 result and function values are ignored", () => {
  const sDirV8 = fsDirV8ForTest( sDir, "test/malformed-v8.test.js" );
  fs.mkdirSync( sDirV8, { recursive: true });
  const sPathSource = fsPathAbs( "src/no-functions.js" );
  fWrite( "src/no-functions.js", "const value = 1;\n" );
  fs.writeFileSync( path.join( sDirV8, "coverage-malformed.json" ), JSON.stringify({
    result: [{ url: pathToFileURL( sPathSource ).href, functions: {} }]
  }));
  fs.writeFileSync( path.join( sDirV8, "coverage-not-array.json" ), JSON.stringify({
    result: { malformed: true }
  }));
  const units = new LineUnits();
  expect(() => new ChildCoverage( sDir, sDir, new SourceIndex())
    .fcAddDir( units, sDirV8, 0 )).not.toThrow();
  expect( units.aasnForPath.size ).toBe( 1 );
  expect( units.aasnForPath.get( "src/no-functions.js" ).size ).toBe( 1 );
});


// @proves s-2hdwqq
/* {#it-lrfp2t} */ test( "a V8 script with no function ranges attributes no execution", () => {
  const sPathSource = fsPathAbs( "src/no-functions.js" );
  fWrite( "src/no-functions.js", "const value = 1;\n" );
  const units = new LineUnits();
  new ChildCoverage( sDir, sDir, new SourceIndex()).fAddScript(
    units, { url: pathToFileURL( sPathSource ).href }, 0
  );
  expect( units.faFile( 1 )[ "src/no-functions.js" ].avnUnitForLine )
    .toEqual({});
});

// @proves s-2hdwqq
/* {#it-6fkgn7} */ test( "a child run without a test key is attributed to its test file", () => {
  const sPathTest = "test/no-key.test.js";
  const sPathSource = fsPathAbs( "src/no-key.js" );
  const sTextSource = "const value = 1;\n";
  const sDirV8 = fsDirV8ForTest( sDir, sPathTest );
  fWrite( "src/no-key.js", sTextSource );
  fs.mkdirSync( sDirV8, { recursive: true });
  fs.writeFileSync( path.join( sDirV8, "coverage-child.json" ), JSON.stringify({
    result: [{
      url: pathToFileURL( sPathSource ).href,
      functions: [{ ranges: [{
        startOffset: 0, endOffset: sTextSource.length, count: 1
      }]}]
    }]
  }));
  const sPathTestAbs = fsPathAbs( sPathTest );
  fs.mkdirSync( path.dirname( fsPathSpawnLog( sDir, sPathTestAbs )), {
    recursive: true
  });
  fs.writeFileSync( fsPathSpawnLog( sDir, sPathTestAbs ), JSON.stringify({
    vaSpawn: [{
      bCarried: true, sDirV8, sCommand: "node child.js", bNode: true,
      nKey: null
    }]
  }));
  const aRecord = new ChildCoverage( sDir, sDir, new SourceIndex())
    .faRecordMerged({
      sPathTest, vaTest: [{ nKey: null }], bWindow: true, aFile: {}
    });
  expect( aRecord.aFile[ "src/no-key.js" ].avnUnitForLine )
    .toEqual({ 1: [ -1 ]});
});


// @proves s-1lktaq
/* {#it-8cew6u} */ test( "an unknown transform module resolves to its suite-relative path", () => {
  expect( fsPathModuleResolved( "missing-transformer", sDir ))
    .toBe( path.resolve( sDir, "missing-transformer" ));
  const aConfig = faConfigForSuite({
    aConfig: { transform: { "\\.fixture$": "missing-transformer" } },
    sDirSuite: sDir,
    sDirRoot: sDir,
    sDirRun: path.join( sDir, "unknown-transform-run" ),
    sSuite: "root",
    sPathSetup: "setup.js",
    sPathReporter: "reporter.js",
    sPathTransform: "transform.js",
    sPathEnvironment: "environment.js"
  });
  expect( aConfig.transform[ "\\.fixture$" ][ 1 ].sPathInner )
    .toBe( path.resolve( sDir, "missing-transformer" ));
});

// @proves s-1lktaq
/* {#it-sobme4} */ test( "a suite transformer can return a source map", async () => {
  const sTransformer = "test/transformer-with-map.js";
  fWrite( sTransformer, [
    "module.exports = { process( sSource ){",
    "  return { code: sSource, map: {",
    "    version: 3, sources: [ 'fixture.js' ], names: [], mappings: ''",
    "  }};",
    "}};",
    ""
  ].join( "\n" ));
  const transformer = await createTransformer({
    sPathInner: fsPathAbs( sTransformer ), xConfigInner: {}
  });
  const aResult = transformer.process( "const value = 1;", "fixture.js", {
    instrument: true,
    config: { rootDir: sDir },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  });
  expect( aResult.map ).toEqual(expect.objectContaining({ version: 3 }));
});

// @proves s-1lktaq
/* {#it-wdjqvv} */ test( "a suite transform makes otherwise unparseable source instrumentable", async () => {
  const sTransformer = "test/transformer-typescript.js";
  const sSource = "src/fixture.ts";
  fWrite( sSource, "const value: number = 1;\n" );
  fWrite( sTransformer, [
    "module.exports = { process( sSource ){",
    "  return { code: sSource.replace( /: number/g, '' ) };",
    "}};",
    ""
  ].join( "\n" ));
  const transformer = await createTransformer({
    sPathInner: fsPathAbs( sTransformer ), xConfigInner: {}
  });
  const aResult = transformer.process(
    "const value: number = 1;", fsPathAbs( sSource ), {
    instrument: true,
    config: { rootDir: sDir },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
    }
  );
  expect( aResult.code ).toContain( "coverage" );
});

// @proves s-1lktaq
/* {#it-4ytr4e} */ test( "the instrumentation guard leaves ordinary increments alone", async () => {
  const transformer = await createTransformer({
    sPathInner: null, xConfigInner: {}
  });
  const aResult = transformer.process(
    "let n = 0; n++; const values = [ 0 ]; values[ 0 ]++;",
    fsPathAbs( "src/guarded.js" ), {
      instrument: true,
      config: { rootDir: sDir },
      configString: "fixture",
      supportsDynamicImport: true,
      supportsExportNamespaceFrom: true,
      supportsStaticESM: true,
      supportsTopLevelAwait: true
    }
  );
  expect( aResult.code ).toContain( "n++" );
  expect( aResult.code ).toContain( "values[0]++" );
  expect( aResult.code ).toMatch( /typeof cov_/ );
  expect(() => transformer.process(
    "const value: number = 1;", fsPathAbs( "src/unparsed.ts" ), {
      instrument: true,
      config: { rootDir: sDir },
      configString: "fixture",
      supportsDynamicImport: true,
      supportsExportNamespaceFrom: true,
      supportsStaticESM: true,
      supportsTopLevelAwait: true
    }
  )).toThrow();
});


// @proves s-ztq1ar
/* {#it-n3h5lm} */ test( "cache keys cover absent, plain and default-exported transformers", async () => {
  const aOptions = {
    instrument: false,
    config: { rootDir: sDir },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  };
  const transformerNone = await createTransformer({
    sPathInner: null, xConfigInner: {}
  });
  const sKeyNone = transformerNone.getCacheKey(
    "const value = 1;", "fixture.js", aOptions
  );
  expect( sKeyNone ).toMatch( /^[0-9a-f]{40}$/ );
  expect( transformerNone.getCacheKey(
    "const value = 1;", "fixture.js", { ...aOptions, instrument: true }
  )).not.toBe( sKeyNone );
  expect( transformerNone.process( "const value = 1;", "fixture.js", aOptions ) )
    .toMatchObject({ code: "const value = 1;", map: null });

  fWrite( "test/transformer-no-cache.js", [
    "module.exports = { process( sSource ){ return sSource; } };", ""
  ].join( "\n" ));
  const transformerNoKey = await createTransformer({
    sPathInner: fsPathAbs( "test/transformer-no-cache.js" ),
    xConfigInner: {}
  });
  expect( transformerNoKey.getCacheKey(
    "const value = 1;", "fixture.js", aOptions
  )).toMatch( /^[0-9a-f]{40}$/ );
  const aSourceMap = new SourceMapGenerator({ file: "fixture.js" });
  aSourceMap.addMapping({
    generated: { line: 1, column: 0 },
    original: { line: 1, column: 0 },
    source: "fixture.js"
  });
  const sInlineMap = Buffer.from( aSourceMap.toString(), "utf8" )
    .toString( "base64" );
  expect( transformerNoKey.process(
    "const value = 1;\n//# sourceMappingURL=data:application/json;base64,"
      + sInlineMap,
    "fixture.js", aOptions
  ).map ).toMatchObject({ version: 3 });

  fWrite( "test/transformer-default.js", [
    "module.exports = { __esModule: true, default: {",
    "  getCacheKey(){ return 'inner-key'; },",
    "  process( sSource ){ return sSource; }",
    "}};", ""
  ].join( "\n" ));
  const transformerDefault = await createTransformer({
    sPathInner: fsPathAbs( "test/transformer-default.js" ),
    xConfigInner: {}
  });
  expect( transformerDefault.getCacheKey(
    "const value = 1;", "fixture.js", aOptions
  )).not.toBe( sKeyNone );

  fWrite( "test/transformer-factory.js", [
    "module.exports = { createTransformer(){ return {",
    "  process( sSource ){ return sSource; }",
    "}; }};", ""
  ].join( "\n" ));
  const transformerFactory = await createTransformer({
    sPathInner: fsPathAbs( "test/transformer-factory.js" ),
    xConfigInner: {}
  });
  expect( transformerFactory.process(
    "const value = 1;", "fixture.js", aOptions
  ).code ).toBe( "const value = 1;" );
});


const fvsTree = ( sDirTop ) => fs.readdirSync( sDirTop, { recursive: true })
  .map(( sPath ) => sPath.split( path.sep ).join( "/" ))
  .filter(( sPath ) => !sPath.startsWith( "tmp/spec-coverage" ))
  .filter(( sPath ) => fs.statSync( path.join( sDirTop, sPath )).isFile())
  .sort()
  .map(( sPath ) => sPath + " " + crypto.createHash( "sha1" )
    .update( fs.readFileSync( path.join( sDirTop, sPath ))).digest( "hex" ));

beforeEach(() => {
  cFixture += 1;
  sDir = path.join( sDirBase, String( cFixture ));
  fs.rmSync( sDir, { recursive: true, force: true });
  fWriteConcord( sDir, {
    aCoverage: {
      ...aCoverageFixture, commands_before: [ sCommandBuild ]
    }
  });
  fWrite( "specs/alpha.md", sSpecAlpha );
  fWrite( "src/alpha.js", sSourceAlpha );
  fWrite( "src/never.js", sSourceNever );
  fWrite( "src/never.test.js", sSourceSmall );
  fWrite( "src/node_modules/dep/index.js", sSourceSmall );
  fWrite( "scripts/tool.js", sSourceSmall );
  fWrite( "eval/probe.js", sSourceSmall );
  fWrite( "packages/pk/src/p.js", sSourceSmall );
  fWrite( "test/alpha.test.js", sTestAlpha );
  fWrite( "test/plain.test.js", sTestPlain );
});

afterAll(() => {
  fs.rmSync( sDirBase, { recursive: true, force: true });
});

describe( "spec-coverage-attributes-lines-to-statements", () => {

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-sb9jpz
  /* {#it-vmu01k} */ test( "an unresolvable runtime test invocation fails and preserves the last measurement", () => {
    expect( faMeasure().z ).toBe( 1 );
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    const aFake = faFakeDefault();
    aFake.root.vaFile[ 0 ].vaTest[ 0 ].sCall = "not a source test call";
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sOut ).toBe( "" );
    expect( aOut.sErr ).toMatch(
      /root suite.*alpha-sum-case.*test\/alpha\.test\.js.*could not be mapped/
    );
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-ztq1ar
  /* {#it-pzc0ap} */ test( "unattributed source execution fails and preserves the last measurement", () => {
    expect( faMeasure().z ).toBe( 1 );
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    const aFake = faFakeDefault();
    aFake.root.vaFile[ 0 ].vaTest[ 0 ].bAttributionIncomplete = true;
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sOut ).toBe( "" );
    expect( aOut.sErr ).toMatch(
      /root suite.*alpha-sum-case.*test\/alpha\.test\.js.*source coverage changed/
    );
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-wnf4e0
  /* {#it-bwea2r} */ test( "same-line test calls map execution to their own callsites", () => {
    fWrite( "test/alpha.test.js", [
      "// @spec specs/alpha.md",
      "const { fzSum, fzDouble } = require( \"../src/alpha.js\" );",
      "test( \"same-line-sum\", () => expect( fzSum( 1, 2 )).toBe( 3 )); "
        + "test( \"same-line-double\", () => expect( fzDouble( 2 )).toBe( 4 ));",
      ""
    ].join( "\n" ));
    const aFake = faFakeDefault();
    aFake.root.vaFile[ 0 ].vaTest = [
      {
        sName: "same-line-sum",
        sCall: "test( \"same-line-sum\"",
        vsHit: [ "const z = zA", "return z;" ]
      },
      {
        sName: "same-line-double",
        sCall: "test( \"same-line-double\"",
        vsHit: [ "return z * 2" ]
      }
    ];
    expect( faMeasure( aFake ).z ).toBe( 1 );
    const aMap = faMapRead();
    const sSource = fsRead( "src/alpha.js" );
    expect( faRegionAt( aMap, "src/alpha.js", fnLineOf(
      sSource, "const z ="
    )).vsTest ).toEqual([
      "test/alpha.test.js:3  same-line-sum"
    ]);
    expect( faRegionAt( aMap, "src/alpha.js", fnLineOf(
      sSource, "return z * 2"
    )).vsTest ).toEqual([
      "test/alpha.test.js:3  same-line-double"
    ]);
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-sb9jpz
  /* {#it-0t386k} */ test( "line-only frames resolve a unique call and reject ambiguity", () => {
    fWrite( "test/alpha.test.js", [
      "// @spec specs/alpha.md",
      "const { fzSum } = require( \"../src/alpha.js\" );",
      "test( \"line-only-sum\", () => expect( fzSum( 1, 2 )).toBe( 3 ));",
      ""
    ].join( "\n" ));
    const aFake = faFakeDefault();
    aFake.root.vaFile[ 0 ].vaTest = [{
      sName: "line-only-sum",
      sCall: "test( \"line-only-sum\"",
      nSourceLine: null,
      nSourceColumn: null,
      vnLineFrame: [ 3 ],
      vsHit: [ "const z = zA", "return z;" ]
    }];
    expect( faMeasure( aFake ).z ).toBe( 1 );
    expect( faRegionAt( faMapRead(), "src/alpha.js", fnLineOf(
      fsRead( "src/alpha.js" ), "const z ="
    )).vsTest ).toEqual([ "test/alpha.test.js:3  line-only-sum" ]);

    fWrite( "test/alpha.test.js", [
      "// @spec specs/alpha.md",
      "const { fzSum, fzDouble } = require( \"../src/alpha.js\" );",
      "test( \"same-line-sum\", () => expect( fzSum( 1, 2 )).toBe( 3 )); "
        + "test( \"same-line-double\", () => expect( fzDouble( 2 )).toBe( 4 ));",
      ""
    ].join( "\n" ));
    aFake.root.vaFile[ 0 ].vaTest = [{
      sName: "same-line-sum",
      sCall: "test( \"same-line-sum\"",
      vsHit: [ "const z = zA", "return z;" ]
    }, {
      sName: "same-line-double",
      sCall: "test( \"same-line-double\"",
      vsHit: [ "return z * 2" ]
    }];
    expect( faMeasure( aFake ).z ).toBe( 1 );
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    aFake.root.vaFile[ 0 ].vaTest = [{
      sName: "line-only invocation",
      sCall: "test( \"same-line-sum\"",
      nSourceLine: null,
      nSourceColumn: null,
      vnLineFrame: [ 3 ],
      vsHit: [ "const z = zA", "return z;" ]
    }];

    const aOut = faMeasure( aFake );

    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sOut ).toBe( "" );
    expect( aOut.sErr ).toMatch( /line-only invocation.*could not be mapped/ );
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-ficxlp
  // @proves s-c0jwlj
  // @proves s-jgxw8n
  /* {#it-mxggnu} */ test( "each executed region names the tests that ran it and what they "
    + "prove", () => {
    expect( faMeasure().z ).toBe( 1 );
    const aMap = faMapRead();
    const sText = fsRead( "src/alpha.js" );
    expect( aMap.sGranularity ).toBe( "test" );
    expect( aMap.sRevision ).toBe( "abc1234def" );
    expect( aMap.sTime ).toBe( sTime );
    expect( faRegionAt( aMap, "src/alpha.js", fnLineOf( sText, "const z =" )))
      .toEqual({
        sPath: "src/alpha.js",
        nFirst: fnLineOf( sText, "const z =" ),
        nLast: fnLineOf( sText, "return z;" ),
        bStale: false,
        vsTest: [ "test/alpha.test.js:5  alpha-sum-case — adds" ],
        vsIdStmt: [ "s-aaaaa1" ],
        vsOwner: [ "specs/alpha.md" ]
      });
    expect( faRegionAt( aMap, "src/alpha.js", fnLineOf( sText, "z + 100" )))
      .toMatchObject({
        vsTest: [ "test/plain.test.js:3  plain adds a hundred" ],
        vsIdStmt: [],
        vsOwner: [ "specs/alpha.md" ]
      });
    aMap.vaAttribution.forEach(( aAttribution ) => {
      expect( Object.keys( aAttribution ).sort()).toEqual(
        [ "vnTest", "vsIdStmt", "vsOwner", "vsTestTag" ]
      );
    });
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-ficxlp
  // @proves s-c0jwlj
  // @proves s-jgxw8n
  /* {#it-rn1tjl} */ test( "a line run while the file loads is attributed to every test in "
    + "each file that loaded it", () => {
    faMeasure();
    const aRegion = faRegionAt(
      faMapRead(), "src/alpha.js", fnLineOf( sSourceAlpha, "const fzDouble" )
    );
    expect( aRegion.vsTest ).toEqual([
      "test/alpha.test.js  (every test in the file)",
      "test/plain.test.js  (every test in the file)"
    ]);
    expect( aRegion.vsIdStmt ).toEqual([ "s-aaaaa1", "s-concl1" ]);
    expect( aRegion.nLast ).toBe( aRegion.nFirst );
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-446dq0
  /* {#it-lj2q22} */ test( "a line run by some but not all of a file's tests names exactly "
    + "those tests", () => {
    fWrite( "test/trio.test.js", [
      "// @spec specs/alpha.md",
      "const { fzSum, fzDouble } = require( \"../src/alpha.js\" );",
      "test( \"sums once\", () => {",
      "  expect( fzSum( 1, 2 )).toBe( 3 );",
      "});",
      "test( \"sums twice\", () => {",
      "  expect( fzSum( 2, 2 )).toBe( 4 );",
      "});",
      "test( \"doubles alone\", () => {",
      "  expect( fzDouble( 2 )).toBe( 4 );",
      "});",
      ""
    ].join( "\n" ));
    const vsHitSum = [ "const z = zA", "return z;" ];
    const aFake = faFakeDefault();
    aFake.root.vaFile = [{
      sPathTest: "test/trio.test.js",
      vsLoad: vsNeedleLoad,
      vaTest: [
        { sName: "sums twice", sCall: "test( \"sums twice", vsHit: vsHitSum },
        { sName: "sums once", sCall: "test( \"sums once", vsHit: vsHitSum },
        {
          sName: "doubles alone",
          sCall: "test( \"doubles alone",
          vsHit: [ "return z * 2" ]
        }
      ]
    }];
    expect( faMeasure( aFake ).z ).toBe( 1 );
    const aRegion = faRegionAt(
      faMapRead(), "src/alpha.js", fnLineOf( sSourceAlpha, "const z =" )
    );
    expect( aRegion.vsTest.slice().sort()).toEqual([
      "test/trio.test.js:3  sums once",
      "test/trio.test.js:6  sums twice"
    ]);
  });

  // @proves s-e31j3s
  // @proves s-2ievqg
  // @proves s-4ppmq1
  // @proves s-446dq0
  /* {#it-5cf0yi} */ test( "every output states the granularity", () => {
    const vsOut = [
      faMeasure().sOut,
      faRun([ "--report" ]).sOut,
      faRun([ "--sid", "s-aaaaa1" ]).sOut,
      faRun([ "--file", "src/alpha.js" ]).sOut
    ];
    vsOut.forEach(( sOut ) => {
      expect( sOut.split( "\n" )[ 0 ]).toMatch(
        /^granularity: test — a line executed outside any one test is /
      );
    });
  });
});




describe( "spec-coverage-reports-uncovered-region", () => {

  // @proves s-y27nq4
  // @proves s-3dd31f
  // @proves s-pbndjp
  // @proves s-pmq9t1
  // @proves s-6qaxu0
  // @proves s-ii54an
  // @proves s-nxes74
  /* {#it-un3j77} */ test( "a function no test calls and every line of an unloaded file are "
    + "listed uncovered", () => {
    const aOut = faMeasure();
    expect( aOut.z ).toBe( 1 );
    const vsUnclassified = fvsGroup( aOut.sOut, "unclassified" );
    expect( vsUnclassified ).toContain(
      "    " + fsRangeUnused() + "  " + fsHashUnused()
    );
    const vsNever = vsUnclassified.filter(( s ) => (
      s.includes( "src/never.js" )
    ));
    expect( vsNever ).toEqual([ expect.stringMatching(
      /^ {4}src\/never\.js:3-7 {2}[0-9a-f]{7}$/
    )]);
  });

  // @proves s-y27nq4
  // @proves s-3dd31f
  // @proves s-pbndjp
  // @proves s-pmq9t1
  // @proves s-6qaxu0
  // @proves s-ii54an
  // @proves s-nxes74
  /* {#it-jvpl25} */ test( "the source in scope is src, packages/*/src, scripts and eval, "
    + "without tests or node_modules", () => {
    const sOut = faMeasure().sOut;
    expect( sOut ).toContain( "scripts/tool.js:1-1" );
    expect( sOut ).toContain( "eval/probe.js:1-1" );
    expect( sOut ).toContain( "packages/pk/src/p.js:1-1" );
    expect( sOut ).not.toContain( "never.test.js" );
    expect( sOut ).not.toContain( "node_modules" );
  });

  // @proves s-y27nq4
  // @proves s-3dd31f
  // @proves s-pbndjp
  // @proves s-pmq9t1
  // @proves s-6qaxu0
  // @proves s-itmj4d
  /* {#it-wde2ol} */ test( "the report opens with the measurement and the suite counts, then "
    + "four lists", () => {
    const vsLine = faMeasure().sOut.split( "\n" );
    expect( vsLine.slice( 1, 4 )).toEqual([
      "revision: abc1234def  dirty: yes  measured: " + sTime,
      "root suite: 3 passed, 0 failed, 1 skipped",
      "web suite: 0 passed, 0 failed, 0 skipped"
    ]);
    expect( vsLine.filter(( s ) => /^\([a-z]\)/.test( s ))
      .map(( s ) => s.slice( 0, 3 ))).toEqual([ "(a)", "(b)", "(c)", "(d)" ]);
  });
});

describe( "the report lists unmeasured execution", () => {
  // @proves s-ujk1xp
  /* {#it-l2m58j} */ test( "a process started without the measurement's settings, a Node.js "
    + "process that left no coverage and a bundle with no source map are "
    + "each listed with their tests", () => {
    fWrite( "dist/b.js", "module.exports = { z: 1 };\n" );
    const aFake = faFakeDefault();
    aFake.root.vaFile[ 1 ].vaSpawn = [
      {
        nKey: 0,
        sCommand: "node -e 1",
        bCarried: false,
        bNode: true,
        sDirV8: null
      },
      {
        nKey: null,
        sCommand: "node child.js",
        bCarried: true,
        bNode: true,
        sDirV8: fsPathAbs( "tmp/spec-coverage/run/root/v8/none/s0" )
      }
    ];
    aFake.root.vaFile[ 0 ].sPathBundle = "dist/b.js";
    expect( fvsSection( faMeasure( aFake ).sOut, "(d)" )).toEqual([
      "  process started with an environment that drops the measurement's "
      + "settings: node -e 1",
      "    test  test/plain.test.js:3  plain adds a hundred",
      "  Node.js process exited with no coverage collected: node child.js",
      "    test  test/plain.test.js  (every test in the file)",
      "  built bundle with no source map: dist/b.js",
      "    test  test/alpha.test.js  (every test in the file)"
    ]);
  });

  // @proves s-ujk1xp
  /* {#it-eb5bhm} */ test( "an empty list says so", () => {
    const sOut = faMeasure().sOut;
    expect( sOut ).toMatch( /^\(d\) Unmeasured execution \(0\):\n {2}none$/m );
  });
});

describe( "spec-coverage-reports-covered-unspecified", () => {
  // @proves s-f728ge
  // @proves s-xd7yc0
  // @proves s-pbndjp
  /* {#it-68lgdx} */ test( "a region run only by a test proving nothing is listed with that "
    + "test and its owner spec", () => {
    faMeasure();
    const nLine = fnLineOf( sSourceAlpha, "z + 100" );
    const sOut = faRun([ "--report" ]).sOut;
    expect( fvsSection( sOut, "(a) Uncovered" )).not.toContain(
      "  src/alpha.js:" + nLine + "-" + nLine
    );
    expect( fvsSection( sOut, "(b)" )).toEqual([
      "  src/alpha.js:" + nLine + "-" + nLine,
      "    test  test/plain.test.js:3  plain adds a hundred",
      "    owner spec  specs/alpha.md"
    ]);
  });

  // @proves s-f728ge
  // @proves s-xd7yc0
  // @proves s-pbndjp
  /* {#it-t22qkk} */ test( "a test named for a case listed under a Required heading but "
    + "proving nothing still leaves its region listed", () => {
    fWrite( "specs/alpha.md", sSpecAlpha + [
      "## Required cases",
      "",
      "* `plain-adds-hundred` — adds a hundred.",
      ""
    ].join( "\n" ));
    fWrite( "test/plain.test.js", sTestPlain.replace(
      "\"plain adds a hundred\"", "\"plain-adds-hundred — adds\""
    ));
    faMeasure();
    const nLine = fnLineOf( sSourceAlpha, "z + 100" );
    const sOut = faRun([ "--report" ]).sOut;
    expect( fvsSection( sOut, "(a) Uncovered" )).not.toContain(
      "  src/alpha.js:" + nLine + "-" + nLine
    );
    expect( fvsSection( sOut, "(b)" )).toEqual([
      "  src/alpha.js:" + nLine + "-" + nLine,
      "    test  test/plain.test.js:3  plain-adds-hundred — adds",
      "    owner spec  specs/alpha.md"
    ]);
  });

  // @proves s-f728ge
  // @proves s-xd7yc0
  // @proves s-pbndjp
  // @proves s-ul3cij
  /* {#it-kaagmo} */ test( "adding a proof link without remeasurement leaves stale "
    + "execution evidence", () => {
    faMeasure();
    const aBefore = faContextModel( sDir ).aModel.vaCallTest.find(( aCall ) => (
      aCall.sPath === "test/plain.test.js"
    ));
    expect( aBefore.vaStmtCounted.map(( aStmt ) => aStmt.sId )).not.toContain( "s-aaaaa1" );
    fWrite( "test/plain.test.js", sTestPlainLinked );
    const aCurrent = faContextModel( sDir ).aModel.vaCallTest.find(( aCall ) => (
      aCall.sPath === "test/plain.test.js"
    ));
    expect( aCurrent.vaStmtCounted.map(( aStmt ) => aStmt.sId )).toContain( "s-aaaaa1" );
    const aOut = faRun([ "--report" ]);
    expect( aOut.z ).toBe( 1 );
    expect( fvsSection( aOut.sOut, "(b)" )).toEqual([
      "  src/alpha.js:18-18  [stale measurement]",
      "    test  test/plain.test.js  (unmapped test invocation: "
        + "plain adds a hundred)  [stale measurement]"
    ]);
    expect( aOut.sOut ).toMatch( /^\(b\) Covered but unspecified \(1\):$/m );
  });
});


describe( "spec-coverage-sid-lists-impact", () => {
  // @proves s-q18fnp
  // @proves s-g34sjl
  // @proves s-a15jla
  // @proves s-lhwdqe
  /* {#it-hz4ze6} */ test( "a proved statement prints its tests and the regions they run", () => {
    faMeasure();
    const aOut = faRun([ "--sid", "s-aaaaa1" ]);
    const nSum = fnLineOf( sSourceAlpha, "const z =" );
    const nDouble = fnLineOf( sSourceAlpha, "return z * 2" );
    const nPlain = fnLineOf( sSourceAlpha, "z + 100" );
    expect( aOut.z ).toBe( 0 );
    expect( aOut.sOut ).toContain(
      "specs/alpha.md:5  s-aaaaa1  Alpha adds two numbers.\n"
      + "tests proving it (1):\n"
      + "  test/alpha.test.js:5  alpha-sum-case — adds\n"
    );
    expect( aOut.sOut ).toContain(
      "  src/alpha.js:" + nSum + "-" + ( nSum + 1 )
    );
    expect( aOut.sOut ).toContain( "  src/alpha.js:3-3\n" );
    expect( aOut.sOut ).not.toContain( "src/alpha.js:" + nDouble + "-" );
    expect( aOut.sOut ).not.toContain( "src/alpha.js:" + nPlain + "-" );
  });

  // @proves s-q18fnp
  // @proves s-g34sjl
  // @proves s-a15jla
  // @proves s-lhwdqe
  /* {#it-gzzc7m} */ test( "a root prints the regions of its conclusions' tests", () => {
    faMeasure();
    const aOut = faRun([ "--sid", "s-rootaa" ]);
    const nDouble = fnLineOf( sSourceAlpha, "return z * 2" );
    expect( aOut.z ).toBe( 0 );
    expect( aOut.sOut ).toContain( "statements beneath it: s-concl1\n" );
    expect( aOut.sOut ).toContain( "  test/alpha.test.js:9  doubles\n" );
    expect( aOut.sOut ).toContain(
      "  src/alpha.js:" + nDouble + "-" + nDouble + "\n"
    );
  });

  // @proves s-q18fnp
  // @proves s-g34sjl
  // @proves s-a15jla
  // @proves s-8v5k2d
  // @proves s-lhwdqe
  /* {#it-ope517} */ test( "a statement no test proves says so and exits non-zero", () => {
    faMeasure();
    const aOut = faRun([ "--sid", "s-nottst" ]);
    expect( aOut.z ).toBe( 1 );
    expect( aOut.sOut ).toContain( "no test proves s-nottst\n" );
  });

  // @proves s-q18fnp
  // @proves s-g34sjl
  // @proves s-a15jla
  // @proves s-lhwdqe
  /* {#it-cf7amt} */ test( "an unmarked or duplicate id prints nothing and exits non-zero", () => {
    faMeasure();
    [ "s-zzzzzz", "s-dupdup" ].forEach(( sId ) => {
      const aOut = faRun([ "--sid", sId ]);
      expect( aOut.z ).not.toBe( 0 );
      expect( aOut.sOut ).toBe( "" );
      expect( aOut.sErr ).toContain( sId );
    });
  });
});


describe( "spec-coverage-review-never-hides", () => {
  // @proves s-kp5fav
  // @proves s-j6v4nq
  // @proves s-vqckkr
  // @proves s-4ne8xs
  // @proves s-xk9tq1
  /* {#it-0ulmzt} */ test( "classified regions stay listed under their verdicts with their "
    + "reasons", () => {
    faMeasure();
    const sNever = fvsGroup( faRun([ "--report" ]).sOut, "unclassified" )
      .find(( s ) => s.includes( "src/never.js" )).trim().split( "  " );
    const sReview = [
      "# Review",
      "",
      "* " + fsRangeUnused() + " " + fsHashUnused()
      + " missing-test — the unused branch needs a case",
      "* " + sNever[ 0 ] + " " + sNever[ 1 ]
      + " unspecified — nothing says what fzNever returns",
      ""
    ].join( "\n" );
    fWrite( "spec-coverage-review.md", sReview );
    const aOut = faMeasure();
    expect( aOut.z ).toBe( 1 );
    expect( fvsGroup( aOut.sOut, "missing-test" )).toEqual([
      "    " + fsRangeUnused() + "  " + fsHashUnused()
      + " — the unused branch needs a case"
    ]);
    expect( fvsGroup( aOut.sOut, "unspecified — findings for the architect" ))
      .toEqual([
        "    " + sNever.join( "  " ) + " — nothing says what fzNever returns"
      ]);
    expect( fvsGroup( aOut.sOut, "unclassified" ).join( "\n" ))
      .not.toMatch( /never\.js|src\/alpha\.js:13/ );
    expect( fsRead( "spec-coverage-review.md" )).toBe( sReview );
  });

  // @proves s-kp5fav
  // @proves s-j6v4nq
  // @proves s-vqckkr
  // @proves s-4ne8xs
  // @proves s-xk9tq1
  /* {#it-uucfcw} */ test( "no verdict exempts a region: any other verdict is a malformed "
    + "entry and the region stays unclassified", () => {
    fWrite( "spec-coverage-review.md", "* " + fsRangeUnused() + " "
      + fsHashUnused() + " exempt — generated code\n" );
    const aOut = faMeasure();
    expect( fvsSection( aOut.sOut, "(c)" )).toEqual([
      "  spec-coverage-review.md:1  * " + fsRangeUnused() + " "
      + fsHashUnused() + " exempt — generated code  (malformed)"
    ]);
    expect( fvsGroup( aOut.sOut, "unclassified" )).toContain(
      "    " + fsRangeUnused() + "  " + fsHashUnused()
    );
  });
});

// @proves s-k46usp
// @proves s-m0ujxb
/* {#it-0y1ick} */ test( "a bullet opening with a path and range in another form is "
  + "malformed; every other line is ignored", () => {
  fWrite( "spec-coverage-review.md", [
    "# Notes about src/alpha.js:1-2",
    "Some prose src/alpha.js:13-14 that is not a bullet.",
    "* a bullet with no range at all",
    "* src/alpha.js:13-14 nothash missing-test — bad hash",
    "* src/alpha.js:13-14 " + fsHashUnused() + " missing-test —   ",
    ""
  ].join( "\n" ));
  const aOut = faMeasure();
  expect( fvsSection( aOut.sOut, "(c)" ).map(( s ) => s.slice( 0, 28 )))
    .toEqual([
      "  spec-coverage-review.md:4 ", "  spec-coverage-review.md:5 "
    ]);
});

describe( "an unspecified region stays a finding for the architect until a "
  + "proving test runs it", () => {
  const fsEntryPlain = () => {
    const nLine = fnLineOf( sSourceAlpha, "z + 100" );
    return "* src/alpha.js:" + nLine + "-" + nLine + " "
      + fsHashForRegion( sSourceAlpha.split( "\n" ), nLine, nLine )
      + " unspecified — what is the hundred for\n";
  };


});

describe( "spec-coverage-review-follows-moved-code", () => {
  const fsEntry = () => (
    "* " + fsRangeUnused() + " " + fsHashUnused()
    + " missing-test — owed a case\n"
  );

  // @proves s-ba6b5c
  // @proves s-jr9fxe
  /* {#it-qqyp2m} */ test( "an entry still applies after lines are inserted above its "
    + "region", () => {
    fWrite( "spec-coverage-review.md", fsEntry());
    fWrite( "src/alpha.js", "// one\n// two\n// three\n" + sSourceAlpha );
    const aOut = faMeasure();
    expect( fvsGroup( aOut.sOut, "missing-test" )).toEqual([
      "    " + fsRangeUnused() + "  " + fsHashUnused() + " — owed a case"
    ]);
    expect( fsRangeUnused()).toBe( "src/alpha.js:16-17" );
    expect( fvsSection( aOut.sOut, "(c)" )).toEqual([]);
  });

  // @proves s-ba6b5c
  // @proves s-jr9fxe
  // @proves s-h9g0we
  /* {#it-zrcwma} */ test( "PAIRED: after the region's text is edited the entry is stale and "
    + "the region unclassified", () => {
    const sEntry = fsEntry();
    fWrite( "spec-coverage-review.md", sEntry );
    fWrite( "src/alpha.js", sSourceAlpha.replace( "z - 1", "z - 2" ));
    const aOut = faMeasure();
    expect( fvsGroup( aOut.sOut, "missing-test" )).toEqual([]);
    expect( fvsSection( aOut.sOut, "(c)" )).toEqual([
      "  spec-coverage-review.md:1  " + sEntry.trim()
      + "  (stale: it no longer identifies a measured source region)"
    ]);
    expect( fvsGroup( aOut.sOut, "unclassified" )).toContain(
      "    " + fsRangeUnused() + "  " + fsHashUnused()
    );
  });
});

// @proves s-jr9fxe
// @proves s-h9g0we
/* {#it-36p34n} */ test( "an entry matching only blank source lines is stale", () => {
  const sText = fsRead( "src/alpha.js" );
  const nBlank = 2;
  fWrite( "spec-coverage-review.md", "* src/alpha.js:" + nBlank + "-" + nBlank
    + " " + fsHashForRegion( sText.split( "\n" ), nBlank, nBlank )
    + " missing-test — no executable code\n" );
  const aOut = faMeasure();
  expect( fvsSection( aOut.sOut, "(c)" )).toEqual([
    expect.stringContaining(
      "(stale: it no longer identifies a measured source region)"
    )
  ]);
});


// @proves s-2ggdsa
/* {#it-bz9rc6} */ test( "spec-coverage-review-discharged-listed — an entry whose region a test "
  + "now runs is listed as removable", () => {
  fWrite( "spec-coverage-review.md", "* " + fsRangeUnused() + " "
    + fsHashUnused() + " missing-test — owed a case\n" );
  fWrite( "test/unused.test.js", sTestUnused );
  const aFake = faFakeDefault();
  aFake.root.vaFile.push( aFileUnusedRun );
  const aOut = faMeasure( aFake );
  expect( fvsGroup( aOut.sOut, "missing-test" )).toEqual([]);
  expect( fvsSection( aOut.sOut, "(c)" )).toEqual([
    "  spec-coverage-review.md:1  * " + fsRangeUnused() + " " + fsHashUnused()
    + " missing-test — owed a case  (discharged: a test now executes it; "
    + "removable)"
  ]);
});

describe( "spec-coverage-writes-only-tmp", () => {
  // @proves s-vn5mcf
  // @proves s-dokd3g
  // @proves s-qmobm8
  // @proves s-c4ht17
  /* {#it-rcis2u} */ test( "coverage outputs stay in tmp/spec-coverage apart from the declared parse cache", () => {
    fWrite( "data/state.json", "{}\n" );
    fWrite( "package.json", "{ \"name\": \"fixture\" }\n" );
    fWrite( "jest.config.js", "module.exports = {};\n" );
    fWrite( "implementation_notes/alpha.md", "# note\n" );
    fWrite( "spec-coverage-review.md", "* " + fsRangeUnused() + " "
      + fsHashUnused() + " missing-test — owed\n" );
    const vsBefore = fvsTree( sDir ).filter(( sPath ) => (
      !sPath.startsWith( "tmp/concord/cache/" )
    ));
    expect( faMeasure().z ).toBe( 1 );
    faRun([ "--report" ]);
    faRun([ "--sid", "s-aaaaa1" ]);
    faRun([ "--file", "src/alpha.js" ]);
    expect( fvsTree( sDir ).filter(( sPath ) => (
      !sPath.startsWith( "tmp/concord/cache/" )
    ))).toEqual( vsBefore );
    expect( fs.readdirSync( fsPathAbs( "tmp/spec-coverage" )).sort())
      .toEqual([ "incremental", "map.json", "measurement.json", "run" ]);
  });

  // @proves s-vn5mcf
  // @proves s-dokd3g
  // @proves s-qmobm8
  // @proves s-c4ht17
  /* {#it-kwz172} */ test( "a new measurement replaces the previous one", () => {
    faMeasure();
    const aFake = faFakeDefault();
    aFake.root.aCount.cPassed = 9;
    faMeasure( aFake );
    expect( fxJsonRead( fsPathAbs( "tmp/spec-coverage/measurement.json" ))
      .aSuite.root.cPassed ).toBe( 9 );
  });

});

// @proves s-zstgty
/* {#it-biutq5} */ test( "a malformed project config is rejected before setting up a runner", () => {
  fWrite( "concord.json", "{ not json\n" );
  let sOut = "";
  let sErr = "";
  const z = fzMain(
    [], sDir, ( s ) => { sOut += s;}, ( s ) => { sErr += s;}
  );
  expect( z ).toBe( 2 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toContain( "spec-coverage: concord.json is not one JSON object\n" );
  expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage" ))).toBe( false );
});



describe( "a suite that does not run to completion keeps the previous "
  + "measurement", () => {



});

// @proves s-itmj4d
/* {#it-trs1jw} */ test( "the measurement records revision, dirtiness, time and counts", () => {
  const aOut = faMeasure();
  const aMeasurement = fxJsonRead(
    fsPathAbs( "tmp/spec-coverage/measurement.json" )
  );
  expect( aMeasurement ).toMatchObject({
    sRevision: "abc1234def",
    bDirty: true,
    sTime,
    aSuite: {
      root: { cPassed: 3, cFailed: 0, cSkipped: 1 },
      web: { cPassed: 0, cFailed: 0, cSkipped: 0 }
    }
  });
  expect( aOut.sOut ).toContain( "root suite: 3 passed, 0 failed, 1 skipped" );
  const nDouble = fnLineOf( sSourceAlpha, "return z * 2" );
  expect( faRegionAt( faMapRead(), "src/alpha.js", nDouble ).vsTest )
    .toEqual([ "test/alpha.test.js:9  doubles" ]);
});


describe( "the measurement records the time it was taken", () => {
});

// @proves s-yvjexk
/* {#it-9ah23x} */ test( "the real runner's web build runs the checkout's build:web script "
  + "and reports whether it succeeded", () => {
  const runner = new SuiteRunner( sDir, () => {});
  const sCheckCwd = "node -e " + JSON.stringify(
    "process.exit( process.cwd() === " + JSON.stringify( sDir ) + " ? 0 : 4 )"
  );
  fWrite( "package.json", JSON.stringify({
    scripts: { "build:web": sCheckCwd }
  }));
  expect( runner.fbCommand( sCommandBuild )).toBe( true );
  fWrite( "package.json", JSON.stringify({
    scripts: { "build:web": "node -e \"process.exit( 3 )\"" }
  }));
  expect( runner.fbCommand( sCommandBuild )).toBe( false );
});


describe( "spec-coverage-declared-source — the source in scope is the "
  + "declared source", () => {
  // @proves s-qxdm0w
  /* {#it-d0fom9} */ test( "a measurement holds the files under the declared source only, and "
    + "--file outside it names the declared directories", () => {
    fWriteConcord( sDir, {
      aCoverage: {
        ...aCoverageFixture, source_directories: [ "lib/*" ]
      }
    });
    fWrite( "lib/one/l.js", sSourceSmall );
    fWrite( "lib/top.js", sSourceSmall );
    expect( faMeasure().z ).toBe( 1 );
    expect( Object.keys( fxJsonRead(
      fsPathAbs( "tmp/spec-coverage/measurement.json" )
    ).aFile )).toEqual([ "lib/one/l.js" ]);
    const aOut = faRun([ "--file", "src/alpha.js" ]);
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sErr ).toBe(
      "spec-coverage: src/alpha.js is not source in scope (lib/*/)\n"
    );
  });
});


// @proves s-xd7yc0
// @proves s-92u5vq
/* {#it-42fcdv} */ test( "the command run as a script prints the report of the last "
  + "measurement and exits nonzero when it contains findings", () => {
  faMeasure();
  const aResult = spawnSync( sPathSpecCoverage, [ "--report" ], {
    cwd: sDir, encoding: "utf8"
  });
  expect( aResult.status ).toBe( 1 );
  expect( aResult.stdout ).toBe( faRun([ "--report" ]).sOut );
});

describe( "a measurement runs both suites, the web build first, with "
  + "coverage", () => {

});


// @proves s-5d2c66
/* {#it-ucyuaj} */ test( "a source file changed since the measurement is named stale in every "
  + "output", () => {
  faMeasure();
  fWrite( "src/alpha.js", sSourceAlpha + "// later\n" );
  const sStale = "[stale measurement]";
  expect( faRun([ "--file", "src/alpha.js" ]).sOut.split( "\n" )[ 1 ])
    .toBe( "src/alpha.js  " + sStale );
  expect( faRun([ "--file", "src/never.js" ]).sOut ).not.toContain( sStale );
  expect( faRun([ "--sid", "s-aaaaa1" ]).sOut ).toContain(
    "src/alpha.js:3-3  " + sStale
  );
  const sReport = faRun([ "--report" ]).sOut;
  expect( sReport ).toContain( fsRangeUnused().replace( /\d+-\d+/, "13-14" ));
  expect( sReport.split( "\n" ).filter(( s ) => s.includes( "src/alpha.js" ))
    .every(( s ) => s.endsWith( sStale ))).toBe( true );
  expect( faMapRead().vaRegion.filter(( a ) => a.bStale )
    .every(( a ) => a.sPath === "src/alpha.js" )).toBe( true );
});



// @proves s-bbd75g
// @proves s-4h0x2n
/* {#it-983hw4} */ test( "queries and --report run no suite and read only the last "
  + "measurement", () => {
  faMeasure();
  expect( faRun([ "--report" ], new ThrowingRunner()).z ).toBe( 1 );
  expect( faRun([ "--sid", "s-aaaaa1" ], new ThrowingRunner()).z )
    .toBe( 0 );
  expect( faRun([ "--file", "src/alpha.js" ], new ThrowingRunner()).z )
    .toBe( 1 );
});

// @proves s-y4mlwx
// @proves s-pywwqh
/* {#it-5axkux} */ test( "a missing review file holds no entries and the report says it is "
  + "absent", () => {
  const aOut = faMeasure();
  expect( fvsSection( aOut.sOut, "(c)" )).toEqual([
    "  spec-coverage-review.md is absent"
  ]);
  expect( fvsGroup( aOut.sOut, "unclassified" ).length ).toBeGreaterThan( 0 );

  fs.mkdirSync( fsPathAbs( "spec-coverage-review.md" ));
  const aUnreadable = faMeasure();
  expect( fvsSection( aUnreadable.sOut, "(c)" )).toEqual([
    "  spec-coverage-review.md is absent"
  ]);
  expect( fvsGroup( aUnreadable.sOut, "unclassified" ).length )
    .toBeGreaterThan( 0 );
});


// @proves s-m3tqg6
/* {#it-pqqayb} */ test( "a transformed file's lines are reported in its own numbering", () => {
  const sPathSrc = path.join( sDir, "src", "view.jsx" );
  const generator = new SourceMapGenerator({ file: "view.js" });
  generator.addMapping({
    generated: { line: 5, column: 0 },
    original: { line: 2, column: 0 },
    source: sPathSrc
  });
  const aRecord = faRecordForResult({
    sDirRoot: sDir,
    sSuite: "web",
    sPathTest: path.join( sDir, "test", "view.test.js" ),
    aCoverage: { [ sPathSrc ]: {
      statementMap: { 0: { start: { line: 5, column: 0 }}},
      s: { 0: 1 },
      inputSourceMap: generator.toJSON()
    }},
    aWindow: null
  });
  expect( aRecord.aFile[ "src/view.jsx" ]).toEqual({
    vnLine: [ 2 ], avnUnitForLine: { 2: [ -1 ]}
  });
  expect( aRecord.bWindow ).toBe( false );
});
