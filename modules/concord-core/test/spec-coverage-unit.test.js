"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { pathToFileURL } = require( "url" );
const crypto = require( "crypto" );
const { createInstrumenter } = require( "istanbul-lib-instrument" );
const { SourceMapGenerator } = require( "source-map" );
const { fzMain, fzMeasureAndReport } = require(
  "../scripts/spec-coverage.js"
);
const { fzWriteMapFile } = require( "../scripts/spec-coverage-query.js" );
const { faReview, fsReport } = require( "../scripts/spec-coverage-map.js" );
const { faMapFile, fsFile, fsSid } = require(
  "../scripts/spec-coverage-map-query.js"
);
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const SpecCoverageReporter = require( "../scripts/spec-coverage-reporter.js" );
const {
  fsPathWindow, fxJsonRead, faRecordForResult, fxMapForSource, SourceIndex,
  LineUnits, fvaPosStmtForSource, fbPathInScope, faSummaryForResults
} = require( "../scripts/spec-coverage-collect.js" );
const {
  sKeyTest, fsPathSpawnLog, fsDirV8ForTest, fvzCount, favzSnapshot, favzRaised,
  fvnLineFrameForStack, fvaSourcePositionFrameForStack
} = require( "../scripts/spec-coverage-window.js" );
const { TestWindows } = require( "../scripts/spec-coverage-window-tracker.js" );
const { fInstallWindowHooks } = require(
  "../scripts/spec-coverage-setup.js"
);
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const {
  fWrappedCallback, sKeyHits, fRecord, faSnapshot, faRaisedForCallsite,
  faSourcePositionForCallback
} = require(
  "../scripts/spec-coverage-context.js"
);
const {
  createTransformer, faOutputForResult
} = require( "../scripts/spec-coverage-transform.js" );
const { fbContextPath } = require(
  "../scripts/spec-coverage-transform-guard.js"
);
const {
  faConfigForSuite, fsHashForRegion, SuiteRunner, faMeasurementForRecords,
  fsEnvironmentResolved, fsPathModuleResolved, fvsUntracedBashCommand
} = require( "../scripts/spec-coverage-measure.js" );
const { faPartialCoverage, fsPartialCoverageText } = require(
  "../scripts/spec-coverage-measure.js"
);
const {
  ChildCoverage, fvaScriptForDump, fvzCountForOffsets
} = require( "../scripts/spec-coverage-v8.js" );
const { spawnSync } = require( "child_process" );
const {
  sPathSpecCoverage, aCoverageFixture, fWriteConcord
} = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );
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

// @proves s-2ievqg
// @proves s-4ppmq1
/* {#ut-ill9qz} */ test( "the JSON map preserves measurement metadata, test units, and per-region attribution", () => {
  const sLabel = "test/alpha.test.js:4 identified";
  expect( faMapFile({
    aMeasurement: {
      sGranularity: "test",
      sRevision: "revision-123",
      bDirty: false,
      sTime: sTime
    },
    vaUnit: [{
      sTag: "#ut-abc123",
      sKind: "unit",
      sPathTest: "test/alpha.test.js",
      aCall: { nLine: 3 }
    }],
    vaRegion: [{
      sPath: "src/alpha.js",
      nFirst: 2,
      nLast: 4,
      bStale: false,
      aAttribution: {
        vsTest: [ sLabel ],
        vsTestTag: [ "#ut-abc123" ],
        vsIdStmt: [ "s-123456" ],
        vsOwner: [ "specs/alpha.md" ]
      }
    }]
  })).toEqual({
    sGranularity: "test",
    sRevision: "revision-123",
    bDirty: false,
    sTime,
    vsTest: [ sLabel ],
    vaTestUnit: [{
      sTag: "#ut-abc123",
      sKind: "unit",
      sPathTest: "test/alpha.test.js",
      nSourceLine: 4
    }],
    vaAttribution: [{
      vnTest: [ 0 ],
      vsTestTag: [ "#ut-abc123" ],
      vsIdStmt: [ "s-123456" ],
      vsOwner: [ "specs/alpha.md" ]
    }],
    vaRegion: [{
      sPath: "src/alpha.js",
      nFirst: 2,
      nLast: 4,
      bStale: false,
      nAttribution: 0
    }]
  });
});

// @proves s-2ievqg
/* {#ut-gd5hq2} */ test( "the per-file map reports region attribution and files absent from the measurement", () => {
  const aRegion = {
    sPath: "src/alpha.js", nFirst: 2, nLast: 4, sHash: "abcdef0",
    vnUnit: [ 0 ],
    vsTest: [ "test/alpha.test.js:4 identified" ],
    vsIdStmt: [ "s-123456" ],
    vsOwner: [ "specs/alpha.md" ]
  };
  expect( fsFile({
    aMeasurement: {
      sGranularity: "test", sRevision: "revision-123", bDirty: false,
      sTime, aSuite: {}, aFile: { "src/alpha.js": {} }
    },
    absStale: new Map([[ "src/alpha.js", false ]]),
    vaRegion: [ aRegion ]
  }, "src/alpha.js" )).toBe([
    "granularity: test — a line executed outside any one test is attributed to every test in its file",
    "src/alpha.js",
    "  2-4  abcdef0",
    "    test  test/alpha.test.js:4 identified",
    "    statement  s-123456",
    "    owner spec  specs/alpha.md",
    ""
  ].join( "\n" ));
  expect( fsFile({
    aMeasurement: {
      sGranularity: "test", sRevision: "revision-123", bDirty: false,
      sTime, aSuite: {}, aFile: {}
    },
    absStale: new Map([[ "src/added.js", false ]]),
    vaRegion: []
  }, "src/added.js" )).toBe([
    "granularity: test — a line executed outside any one test is attributed to every test in its file",
    "src/added.js",
    "  not in the last measurement",
    ""
  ].join( "\n" ));
});

// @proves s-ynbwjj
/* {#ut-3lzvvl} */ test( "the complete JSON map is persisted under tmp/spec-coverage", () => {
  const aMap = {
    sGranularity: "test",
    sRevision: "revision-456",
    bDirty: true,
    sTime,
    vsTest: [],
    vaTestUnit: [],
    vaAttribution: [],
    vaRegion: []
  };
  const sPath = fzWriteMapFile( sDir, aMap );

  expect( sPath ).toBe( fsPathAbs( "tmp/spec-coverage/map.json" ));
  expect( fs.readdirSync( fsPathAbs( "tmp/spec-coverage" ))).toEqual([
    "map.json"
  ]);
  expect( JSON.parse( fs.readFileSync( sPath, "utf8" ))).toEqual( aMap );
});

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



// @proves s-m3tqg6
// @proves s-azai1i
/* {#ut-1b85li} */ test( "a source-map entry at a different original column still assigns its source line", () => {
  const sPathRel = "src/column-map.js";
  const sPathAbs = fsPathAbs( sPathRel );
  const generator = new SourceMapGenerator({ file: "column-map.js" });
  generator.addMapping({
    generated: { line: 1, column: 14 },
    original: { line: 3, column: 0 },
    source: "column-map.js"
  });
  const sText = [ "// header", "", "const value = 1;",
    "//# sourceMappingURL=data:application/json;base64,"
      + Buffer.from( generator.toString(), "utf8" ).toString( "base64" ), ""
  ].join( "\n" );
  fWrite( sPathRel, sText );
  const index = new SourceIndex();
  expect( Array.from( index.fasPos( sPathAbs ))).not.toContain( "3:0" );
  const aRecord = faRecordForResult({
    sDirRoot: sDir,
    sSuite: "root",
    sPathTest: fsPathAbs( "test/column.test.js" ),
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

// @proves s-m3tqg6
// @proves s-u50lci
/* {#ut-saufzc} */ test( "a generated bundle maps a different original column to its executable source line", () => {
  const sPathSource = "src/bundle-column-map.js";
  const sPathSourceAbs = fsPathAbs( sPathSource );
  const sPathBundleAbs = fsPathAbs( "dist/bundle-column-map.js" );
  fWrite( sPathSource, [ "// header", "", "const value = 1;", "" ].join( "\n" ));
  const generator = new SourceMapGenerator({ file: "bundle-column-map.js" });
  generator.addMapping({
    generated: { line: 1, column: 14 },
    original: { line: 3, column: 0 },
    source: "../src/bundle-column-map.js"
  });
  const index = new SourceIndex();
  expect( Array.from( index.fasPos( sPathSourceAbs ))).not.toContain( "3:0" );
  const aRecord = faRecordForResult({
    sDirRoot: sDir,
    sSuite: "root",
    sPathTest: fsPathAbs( "test/bundle-column-map.test.js" ),
    aCoverage: { [ sPathBundleAbs ]: {
      statementMap: { 0: { start: { line: 1, column: 14 }}},
      s: { 0: 1 },
      inputSourceMap: generator.toJSON()
    }},
    aWindow: null,
    index
  });
  expect( aRecord.aFile ).toEqual(expect.objectContaining({
    [ sPathSource ]: { vnLine: [ 3 ], avnUnitForLine: { 3: [ -1 ]}}
  }));
});


// @proves s-wnf4e0
/* {#ut-qzv065} */ test( "test.each expansions at one source line share one test unit", () => {
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [{
      sSuite: "root",
      sPathTest: "test/parameterized.test.js",
      vaTest: [
        {
          sName: "case one", nSourceLine: 81, nSourceColumn: 7,
          vnLineFrame: [ 81 ]
        },
        {
          sName: "case two", nSourceLine: 81, nSourceColumn: 7,
          vnLineFrame: [ 81 ]
        }
      ],
      aFile: {
        "src/alpha.js": {
          vnLine: [ 1 ], avnUnitForLine: { 1: [ 0, 1 ]}
        }
      }
    }],
    avsTextForPath: new Map([[ "src/alpha.js", "const alpha = 1;\n" ]]),
    aSuite: {},
    aGit: { sRevision: "r", bDirty: false },
    sTime: "t"
  });

  expect( aMeasurement.vaUnit ).toHaveLength( 2 );
  expect( aMeasurement.vaUnit[ 1 ]).toMatchObject({
    sPathTest: "test/parameterized.test.js",
    sName: "case one",
    nSourceLine: 81
  });
  expect( aMeasurement.vaRegion ).toEqual([
    expect.objectContaining({
      sPath: "src/alpha.js", nFirst: 1, nLast: 1, vnUnit: [ 1 ]
    })
  ]);
});

// @proves s-29p08w
/* {#ut-4mzymb} */ test( "an executable extensionless Node launcher is source in scope", () => {
  fWrite( "bin/concord", "#!/usr/bin/env node\nprocess.exit( 0 );\n" );
  fs.chmodSync( fsPathAbs( "bin/concord" ), 0o755 );
  expect( fbPathInScope( "bin/concord", [ "bin" ], sDir )).toBe( true );
  fWrite( "bin/shell-script", "#!/bin/sh\nexit 0\n" );
  fs.chmodSync( fsPathAbs( "bin/shell-script" ), 0o755 );
  expect( fbPathInScope( "bin/shell-script", [ "bin" ], sDir )).toBe( false );
  fWrite( "bin/not-executable", "#!/usr/bin/env node\nprocess.exit( 0 );\n" );
  fs.chmodSync( fsPathAbs( "bin/not-executable" ), 0o644 );
  expect( fbPathInScope( "bin/not-executable", [ "bin" ], sDir )).toBe( false );
  expect( fbPathInScope( "bin/missing", [ "bin" ], sDir )).toBe( false );
});

// @proves s-poh5ca
/* {#ut-eynsyh} */ test( "a transformer that shifts source lines without a map is rejected", async () => {
  fWrite( "shift-transform.js", [
    "module.exports = {",
    "  processAsync( sSource ){ return { code: '\\n' + sSource }; }",
    "};",
    ""
  ].join( "\n" ));
  const transformer = await createTransformer({
    sPathInner: fsPathAbs( "shift-transform.js" ), xConfigInner: {}
  });
  await expect( transformer.processAsync( "const value = 1;\n",
    fsPathAbs( "src/shift.js" ), {
      instrument: false,
      config: { rootDir: sDir },
      configString: "fixture"
    }
  )).rejects.toThrow( /shifted source lines without a source map/ );
});










// @proves s-mrpnyc
// @proves s-h6r2q8
// @proves s-j7p4xk
/* {#ut-r75pvl} */ test.each([
  [ "recorder plus test-tree", false, false ],
  [ "recorder and identified source", true, true ],
  [ "recorder and non-registered source", true, false ]
])(
  "a test window only attributes invocation-scoped hits to its exact test",
  ( sKind, bHasSource, bRegisterSource ) => {
    const windows = new TestWindows();
    const sPathTest = expect.getState().testPath;
    const sPathContext = path.join(
      sDirRepo, "scripts", "spec-coverage-context.js"
    );
    const sPathRecorder = path.join(
      sDirRepo, "scripts", "spec-coverage-window.js"
    );
    const sPathSetup = path.join(
      sDirRepo, "scripts", "spec-coverage-setup.js"
    );
    const sPathTestSupport = path.join(
      sDirRepo, "test", "concord-fixture.js"
    );
    const sPathSource = path.join( sDir, "src", "window.js" );
    const aCoverageBefore = globalThis.__coverage__;
    const aHitsBefore = globalThis[ sKeyHits ];
    const sCircusKey = Object.getOwnPropertySymbols( globalThis )
      .find(( x ) => x.description === "JEST_STATE_SYMBOL");
    const aTestState = sCircusKey === undefined
      ? undefined
      : globalThis[ sCircusKey ];
    const nKeyBefore = globalThis[ Symbol.for( sKeyTest )];
    const aCircusState = aTestState && aTestState.currentlyRunningTest;
    try{
      const aCoverage = {
        [ sPathContext ]: { s: { 0: 0 }},
        [ sPathRecorder ]: { s: { 0: 0 }},
        [ sPathSetup ]: { s: { 0: 0 }},
        [ sPathTestSupport ]: { s: { 0: 0 }}
      };
      if( bHasSource ){
        aCoverage[ sPathSource ] = { s: { 0: 0 }};
      }
      globalThis.__coverage__ = aCoverage;
      globalThis[ sKeyHits ] = {
        faHitsForCallsite: () => ({})
      };
      globalThis[ Symbol.for( sKeyTest )] = 31;
      globalThis[ sCircusKey ] = {
        currentlyRunningTest: {
          asyncError: { stack: `Error\n at body (${sPathTest}:451:3)` }
        }
      };
      windows.sDirRun = sDir;
      windows.fOpen();
      if( bRegisterSource ){
        windows.fRegisterDynamicSource( sPathSource );
      }
      aCoverage[ sPathContext ].s[ 0 ] = 1;
      aCoverage[ sPathSetup ].s[ 0 ] = 1;
      aCoverage[ sPathTestSupport ].s[ 0 ] = 1;
      if( bHasSource ){
        aCoverage[ sPathSource ].s[ 0 ] = 1;
      }
      windows.fClose();
      expect( windows.vaTest[ 0 ].bAttributionIncomplete ).toBe( false );
      expect( windows.vaTest[ 0 ].avzRaised[ sPathSource ] || [])
        .toEqual( bRegisterSource ? [ 0, 1 ] : []);
      expect( Object.keys( windows.vaTest[ 0 ].avzRaised ))
        .not.toContain( sPathContext );
    }
    finally{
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
  }
);

// @proves s-6q4w9e
/* {#ut-6r2m9k} */ test( "a coverage test can identify evaluated project source", () => {
  const windows = new TestWindows();
  const sPathTest = expect.getState().testPath;
  const sPathSource = path.join( sDir, "src", "dynamic.js" );
  const aCoverageBefore = globalThis.__coverage__;
  const aHitsBefore = globalThis[ sKeyHits ];
  const sCircusKey = Object.getOwnPropertySymbols( globalThis )
    .find(( x ) => x.description === "JEST_STATE_SYMBOL");
  const aTestState = sCircusKey === undefined
    ? undefined
    : globalThis[ sCircusKey ];
  const aCircusState = aTestState && aTestState.currentlyRunningTest;
  try{
    const aCoverage = { [ sPathSource ]: { s: { 0: 0 }} };
    globalThis.__coverage__ = aCoverage;
    globalThis[ sKeyHits ] = {
      faHitsForCallsite: () => ({})
    };
    if( aTestState ){
      aTestState.currentlyRunningTest = {
        asyncError: { stack: `Error\n at body (${sPathTest}:780:3)` }
      };
    }
    windows.sDirRun = sDir;
    windows.fOpen();
    windows.fRegisterDynamicSource( sPathSource );
    aCoverage[ sPathSource ].s[ 0 ] = 1;
    windows.fClose();
    expect( windows.vaTest[ 0 ].bAttributionIncomplete ).toBe( false );
    expect( windows.vaTest[ 0 ].avzRaised ).toEqual({
      [ sPathSource ]: [ 0, 1 ]
    });
  }
  finally{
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

// @proves s-k4mz2p
/* {#ut-9z4d2a} */ test( "coverage setup installs lifecycle hooks that respect event-driven windows", () => {
  const vaBeforeEach = [];
  const vaAfterEach = [];
  const vaLifecycle = [];
  const windows = {
    bEventDriven: false,
    fOpen: () => vaLifecycle.push( "open" ),
    fClose: () => vaLifecycle.push( "close" )
  };
  fInstallWindowHooks(
    ( fCallback ) => vaBeforeEach.push( fCallback ),
    ( fCallback ) => vaAfterEach.push( fCallback ),
    windows
  );
  expect( vaBeforeEach ).toHaveLength( 1 );
  expect( vaAfterEach ).toHaveLength( 1 );
  vaBeforeEach[ 0 ]();
  vaAfterEach[ 0 ]();
  expect( vaLifecycle ).toEqual([ "open", "close" ]);
  windows.bEventDriven = true;
  vaBeforeEach[ 0 ]();
  vaAfterEach[ 0 ]();
  expect( vaLifecycle ).toEqual([ "open", "close" ]);
});

// @proves s-nv4vru
/* {#ut-cyaawn} */ test( "dynamic source flushes callbacks before the test attribution window closes", () => {
  const windows = new TestWindows();
  const sPathTest = expect.getState().testPath;
  const sPathSource = path.join( sDir, "src", "dynamic-callback.js" );
  const aCoverageBefore = globalThis.__coverage__;
  const aHitsBefore = globalThis[ sKeyHits ];
  const sCircusKey = Object.getOwnPropertySymbols( globalThis )
    .find(( x ) => x.description === "JEST_STATE_SYMBOL");
  const aTestState = sCircusKey === undefined
    ? undefined
    : globalThis[ sCircusKey ];
  const aCircusState = aTestState && aTestState.currentlyRunningTest;
  try{
    const aCoverage = { [ sPathSource ]: { s: { 0: 0 }} };
    globalThis.__coverage__ = aCoverage;
    globalThis[ sKeyHits ] = {
      faHitsForCallsite: () => ({})
    };
    if( aTestState ){
      aTestState.currentlyRunningTest = {
        asyncError: { stack: `Error\n at body (${sPathTest}:820:3)` }
      };
    }
    windows.sDirRun = sDir;
    windows.fOpen();
    windows.fRegisterDynamicSource( sPathSource, () => {
      aCoverage[ sPathSource ].s[ 0 ]++;
    });
    windows.fClose();
    expect( windows.vaTest[ 0 ].bAttributionIncomplete ).toBe( false );
    expect( windows.vaTest[ 0 ].avzRaised ).toEqual({
      [ sPathSource ]: [ 0, 1 ]
    });
  }
  finally{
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

// @proves s-kmo08a
/* {#ut-2z56ph} */ test( "source that neither instrumenter can parse has no statement positions", () => {
  expect( fvaPosStmtForSource( "const = ;", "broken.js" )).toEqual([]);
});




// @proves s-446dq0
// @proves s-j7p4xk
/* {#ut-kt7ahk} */ test( "overlapping concurrent tests receive only their own source hits", () => {
  const windows = new TestWindows();
  const aHitsBefore = globalThis[ sKeyHits ];
  const aCoverageBefore = globalThis.__coverage__;
  const aHits = new Map();
  const vaRaisedSnapshotKeys = [];
  const vaLegacyCallsiteKeys = [];
  const fCallbackA = fWrappedCallback(() => {}, {
    nLine: 453,
    nColumn: 2
  });
  const fCallbackB = fWrappedCallback(() => {}, {
    nLine: 454,
    nColumn: 2
  });
  const fCallbackC = () => {};
  const fCallbackD = fWrappedCallback(() => {}, {
    nLine: 456,
    nColumn: 2
  });
  const fCallbackE = fWrappedCallback(() => {}, {
    nLine: 457,
    nColumn: 2
  });
  try {
    globalThis[ sKeyHits ] = {
      faSnapshot: () => new Map( aHits ),
      faHitsForCallsite: ( aPosition ) => {
        vaLegacyCallsiteKeys.push( aPosition );
        return aHits.get( aPosition.nLine ) || {};
      },
      faRaisedForCallsite: ( aBefore, aPosition ) => {
        vaRaisedSnapshotKeys.push( aBefore );
        const avzNow = aHits.get( aPosition.nLine ) || {};
        const avzBefore = aBefore.get( aPosition.nLine ) || {};
        return Object.fromEntries( Object.entries( avzNow ).map(([
          sPath, vnNow
        ]) => {
          const vnBefore = avzBefore[ sPath ] || [];
          const vnRaised = [];
          for( let n = 0; n < vnNow.length; n += 2 ){
            const nStatement = vnNow[ n ];
            const nRaised = vnNow[ n + 1 ] - (
              vnBefore[ n + 1 ] || 0
            );
            if( nRaised > 0 ){ vnRaised.push( nStatement, nRaised );}
          }
          return [ sPath, vnRaised ];
        }).filter(([, vnRaised]) => vnRaised.length > 0 ));
      }
    };
    globalThis.__coverage__ = { "src/concurrent.js": { s: { 0: 0, 1: 0 }} };
    const aTestA = {
      name: "concurrent A", concurrent: true, fn: fCallbackA,
      asyncError: { stack: "Error" }
    };
    const aTestB = {
      name: "concurrent B", concurrent: true, fn: fCallbackB,
      asyncError: { stack: "Error" }
    };

    windows.fEvent({ name: "test_start", test: aTestA });
    windows.fEvent({ name: "test_start", test: aTestB });
    globalThis.__coverage__[ "src/concurrent.js" ].s[ 0 ] = 1;
    aHits.set( 453, { "src/concurrent.js": [ 0, 1 ] });
    windows.fEvent({ name: "test_done", test: aTestA });
    globalThis.__coverage__[ "src/concurrent.js" ].s[ 1 ] = 1;
    aHits.set( 454, { "src/concurrent.js": [ 1, 1 ] });
    windows.fEvent({ name: "test_done", test: aTestB });
    const aTestC = {
      name: "concurrent C missing hits", concurrent: true, fn: fCallbackC,
      asyncError: { stack: "Error\n    at " + expect.getState().testPath
        + ":455:2" }
    };
    windows.fEvent({ name: "test_start", test: aTestC });
    expect( faSourcePositionForCallback( aTestC.fn )).toEqual({
      nLine: 455, nColumn: 2
    });
    const aSerialTest = { name: "serial while concurrent runs", fn: fCallbackD };
    windows.fEvent({ name: "test_fn_start", test: aSerialTest });
    globalThis.__coverage__[ "src/concurrent.js" ].s[ 1 ]++;
    aHits.set( 456, { "src/concurrent.js": [ 1, 1 ] });
    windows.fEvent({ name: "test_fn_success", test: aSerialTest });
    windows.fEvent({ name: "test_done", test: aTestC });
    const aSerialAfterConcurrent = {
      name: "serial after concurrent runs", fn: fCallbackE
    };
    windows.fEvent({ name: "test_fn_start", test: aSerialAfterConcurrent });
    globalThis.__coverage__[ "src/concurrent.js" ].s[ 0 ]++;
    aHits.set( 457, { "src/concurrent.js": [ 0, 1 ] });
    windows.fEvent({ name: "test_fn_success", test: aSerialAfterConcurrent });

    expect( windows.vaTest.slice( 0, 2 )).toEqual([
      expect.objectContaining({
        sName: "concurrent A", nSourceLine: 453,
        avzRaised: { "src/concurrent.js": [ 0, 1 ] }
      }),
      expect.objectContaining({
        sName: "concurrent B", nSourceLine: 454,
        avzRaised: { "src/concurrent.js": [ 1, 1 ] }
      })
    ]);
    expect( windows.vaTest[ 2 ] ).toMatchObject({
      sName: "overlapping concurrent tests receive only their own source hits",
      bAttributionIncomplete: false,
      avzRaised: { "src/concurrent.js": [ 1, 1 ] }
    });
    expect( windows.vaTest[ 3 ] ).toMatchObject({
      sName: "concurrent C missing hits",
      bAttributionIncomplete: false,
      avzRaised: {}
    });
    expect( windows.vaTest[ 4 ] ).toMatchObject({
      sName: "overlapping concurrent tests receive only their own source hits",
      bAttributionIncomplete: false,
      avzRaised: { "src/concurrent.js": [ 0, 1 ] }
    });
    expect( windows.aConcurrent.size ).toBe( 0 );
    expect( vaRaisedSnapshotKeys ).toHaveLength( 0 );
    expect( vaLegacyCallsiteKeys ).toHaveLength( 5 );
  }
  finally {
    if( aHitsBefore === undefined ){ delete globalThis[ sKeyHits ]; }
    else { globalThis[ sKeyHits ] = aHitsBefore; }
    if( aCoverageBefore === undefined ){ delete globalThis.__coverage__; }
    else { globalThis.__coverage__ = aCoverageBefore; }
  }
});

// @proves s-l8hvhd
/* {#ut-dfvjqg} */ test( "statement counts use the innermost V8 range and zero outside ranges", () => {
  expect( fvzCountForOffsets([ 2, 9, 11 ], [{ ranges: [
    { startOffset: 0, endOffset: 8, count: 5 },
    { startOffset: 0, endOffset: 10, count: 2 }
  ]}])).toEqual([ 5, 2, 0 ]);
});

// @proves s-2hdwqq
/* {#ut-wg4mdq} */ test( "a V8 dump without results contributes no lines", () => {
  const sDirV8 = fsDirV8ForTest( sDir, "test/empty-v8.test.js" );
  fs.mkdirSync( sDirV8, { recursive: true });
  fs.writeFileSync( path.join( sDirV8, "coverage-empty.json" ), "{}" );
  expect( fvaScriptForDump( sDirV8 )).toEqual({ cDump: 1, vaScript: [] });
});


// @proves s-ddknwk
/* {#ut-xy5zfo} */ test( "Bash commands that discard tracing are listed as unmeasured", () => {
  expect( fvsUntracedBashCommand([
    "__CONCORD_COV__/repo/test/run.sh:4__ env -i bash child.sh",
    "__CONCORD_COV__/repo/test/run.sh:5__ bash traced-child.sh",
    ""
  ].join( "\n" ))).toEqual([ "env -i bash child.sh" ]);
});



// @proves s-1lktaq
/* {#ut-5eix25} */ test( "an unknown Jest environment name is passed through to Jest", () => {
  expect( fsEnvironmentResolved( "concord-missing-environment", sDir ))
    .toBe( "concord-missing-environment" );
});





// @proves s-gclnw5
// @proves s-dzi65l
// @proves s-wtgc88
/* {#ut-m6nct0} */ test( "the coverage recorder module does not recursively record itself", async () => {
  const transformer = await createTransformer({
    sPathInner: null, xConfigInner: {}
  });
  const sPathRecorder = path.join(
    __dirname, "../scripts/spec-coverage-context.js"
  );
  const sSourceRecorder = fs.readFileSync( sPathRecorder, "utf8" );
  const aResult = transformer.process( sSourceRecorder,
    path.join( sDir, "virtual-recorder-source.js" ), {
    instrument: true,
    config: { rootDir: sDirRepo },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  });
  expect( aResult.code ).not.toContain( "globalThis.__concordCoverageRecord(" );
  expect( aResult.code ).not.toContain( "typeof cov_" );
});

// @proves s-dzi65l
/* {#ut-l1pc1a} */ test( "the transform guard resolves and rejects file URLs", () => {
  const sPathRecorder = path.join(
    __dirname, "../scripts/spec-coverage-context.js"
  );
  expect( fbContextPath( pathToFileURL( sPathRecorder ).href )).toBe( true );
  expect( fbContextPath( "file://[invalid" )).toBe( false );
});


// @proves s-m3tqg6
/* {#ut-70xcgd} */ test( "a transform result without code retains the processed input", () => {
  const aInput = { code: "const value = 1;", map: null };
  expect( faOutputForResult( null, aInput )).toBe( aInput );
  expect( faOutputForResult( { code: null }, aInput )).toBe( aInput );
  expect( faOutputForResult( { code: "const value = 2;" }, aInput ))
    .toEqual({ code: "const value = 2;", map: null });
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
  // @proves s-r6304g
  /* {#ut-z4kp9d} */ test( "per-test coverage records keep stable unit and integration identities across line shifts", () => {
    const sPathTest = "test/identified.test.js";
    const sTestText = [
      "// @spec specs/alpha.md",
      "const { fzSum } = require( \"../src/alpha.js\" );",
      "/* {#ut-abc123} */ test( \"identified unit\", () => {",
      "  expect( fzSum( 1, 2 )).toBe( 3 );",
      "});",
      "/* {#it-def456} */ test( \"identified integration\", () => {",
      "  expect( fzSum( 2, 2 )).toBe( 4 );",
      "});",
      ""
    ].join( "\n" );
    fWrite( sPathTest, sTestText );
    const aFake = faFakeDefault();
    aFake.root.vaFile = [{
      sPathTest,
      vsLoad: vsNeedleLoad,
      vaTest: [
        { sName: "identified unit", sCall: "test( \"identified unit", vsHit: [ "const z = zA" ] },
        { sName: "identified integration", sCall: "test( \"identified integration", vsHit: [ "return z;" ] }
      ]
    }];

    expect( faMeasure( aFake ).z ).toBe( 1 );
    const vaFirst = faMapRead().vaTestUnit;
    expect( vaFirst.filter(( aUnit ) => aUnit.sTag )
      .map(( aUnit ) => [ aUnit.sTag, aUnit.sKind ])).toEqual([
      [ "#ut-abc123", "unit" ],
      [ "#it-def456", "integration" ]
    ]);

    fWrite( sPathTest, "// unrelated line shift\n" + sTestText );
    expect( faMeasure( aFake ).z ).toBe( 1 );
    const vaAfterShift = faMapRead().vaTestUnit;
    expect( vaAfterShift.filter(( aUnit ) => aUnit.sTag )
      .map(( aUnit ) => [ aUnit.sTag, aUnit.sKind ])).toEqual([
      [ "#ut-abc123", "unit" ],
      [ "#it-def456", "integration" ]
    ]);
    expect( vaAfterShift.filter(( aUnit ) => aUnit.sTag )
      .map(( aUnit ) => aUnit.nSourceLine )).toEqual(
      vaFirst.filter(( aUnit ) => aUnit.sTag )
        .map(( aUnit ) => aUnit.nSourceLine + 1 )
    );
  });








});

// @proves s-sy3erx
// @proves s-4h0x2n
/* {#ut-q4i8j4} */ test( "--file prints every region of the file with its attribution", () => {
  faMeasure();
  const aOut = faRun([ "--file", "src/alpha.js" ]);
  const nLine = fnLineOf( sSourceAlpha, "const z =" );
  expect( aOut.z ).toBe( 1 );
  expect( aOut.sOut ).toContain(
    "  " + nLine + "-" + ( nLine + 1 ) + "  "
  );
  expect( aOut.sOut ).toContain(
    "    test  test/alpha.test.js:5  alpha-sum-case — adds\n"
    + "    statement  s-aaaaa1\n"
    + "    owner spec  specs/alpha.md\n"
  );
  expect( aOut.sOut ).toContain(
    "  " + fsRangeUnused().split( ":" )[ 1 ] + "  " + fsHashUnused()
    + "  uncovered\n"
  );
});

// @proves s-m9434k
/* {#ut-1udr1p} */ test( "--file names a source file added since the measurement as not in "
  + "it", () => {
  faMeasure();
  fWrite( "src/added.js", sSourceSmall );
  const aOut = faRun([ "--file", "src/added.js" ]);
  expect( aOut.sOut ).toContain( "src/added.js" );
  expect( aOut.sOut ).toContain( "not in the last measurement" );
  expect( faRun([ "--file", "src/alpha.js" ]).sOut ).not.toContain(
    "not in the last measurement"
  );
});

// @proves s-nk7r14
/* {#ut-h1wo7r} */ test( "an unrecognised argument prints usage on stderr, runs nothing and "
  + "exits 2", () => {
  const aOut = faRun([ "--bogus" ]);
  expect( aOut.z ).toBe( 2 );
  expect( aOut.sOut ).toBe( "" );
  expect( aOut.sErr ).toMatch( /unknown argument --bogus.*--report/ );
  expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage" ))).toBe( false );
});

describe( "spec-coverage-reports-uncovered-region", () => {
  // @proves s-y27nq4
  // @proves s-3dd31f
  // @proves s-pbndjp
  // @proves s-bnd029
  // @proves s-6qaxu0
  // @proves s-c4ht17
  // @proves s-4e2e49
  // @proves s-il6j8g
  // @proves s-sywry8
  // @proves s-vn5mcf
  // @proves s-y27nq4
  // @proves s-n7ivv6
  /* {#ut-k8t1c2} */ test( "measurement and report use the declared runs and replace only the "
    + "completed data under tmp/spec-coverage", () => {
    const aRead = new ConfigReader( sDir ).faConfig();
    const vsOutput = [], vsError = [];
    const runner = new FakeRunner( faFakeDefault());
    const aCtx = {
      sDirRoot: sDir,
      aConfig: aRead.aConfig,
      aCoverage: aRead.aConfig.aCoverage,
      fWrite: ( s ) => { vsOutput.push( s );},
      fWriteErr: ( s ) => { vsError.push( s );},
      runner,
      fsTime: () => sTime
    };
    const vsOutsideBefore = fvsTree( sDir ).filter(( s ) => (
      !s.startsWith( "tmp/spec-coverage/" )
        && !s.startsWith( "tmp/concord/cache/" )
    ));
    expect( fzMeasureAndReport( aCtx )).toBe( 1 );
    const sPathMeasurement = fsPathAbs( "tmp/spec-coverage/measurement.json" );
    const aFirst = JSON.parse( fs.readFileSync( sPathMeasurement, "utf8" ));
    expect( aFirst.sTime ).toBe( sTime );
    expect( runner.vsCall ).toEqual([ sCommandBuild, "root", "web" ]);
    expect( vsOutput.join( "" )).toContain( "root suite: 3 passed, 0 failed, 1 skipped" );
    expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage/map.json" ))).toBe( true );
    expect( vsError.join( "" )).toContain(
      "spec-coverage: starting suite root (all tests)"
    );
    expect( vsError.join( "" )).toContain( "spec-coverage: finished suite root:" );
    expect( vsError.join( "" )).toContain(
      "spec-coverage: starting suite web (all tests)"
    );
    expect( vsError.join( "" )).toContain( "spec-coverage: finished suite web:" );

    aCtx.fsTime = () => "2026-10-12T12:00:00.000Z";
    expect( fzMeasureAndReport( aCtx )).toBe( 1 );
    expect( JSON.parse( fs.readFileSync( sPathMeasurement, "utf8" )).sTime )
      .toBe( "2026-10-12T12:00:00.000Z" );
    expect( fvsTree( sDir ).filter(( s ) => (
      !s.startsWith( "tmp/spec-coverage/" )
        && !s.startsWith( "tmp/concord/cache/" )
    ))).toEqual( vsOutsideBefore );
  });



});

describe( "the report lists unmeasured execution", () => {

});

describe( "spec-coverage-reports-covered-unspecified", () => {


});

// @proves s-pbndjp
// @proves s-f728ge
/* {#ut-nytfft} */ test( "executed regions that prove no statement appear under Covered but unspecified", () => {
  const aRegion = {
    sPath: "src/alpha.js", nFirst: 7, nLast: 7, bStale: false,
    sHash: "abcdef0", vnUnit: [ 0 ], vsIdStmt: [],
    vsTest: [ "test/alpha.test.js:10  plain adds a hundred" ],
    vsOwner: [ "specs/alpha.md" ]
  };
  const aMap = {
    aMeasurement: {
      sGranularity: "test", sRevision: "abc1234", bDirty: false, sTime,
      aSuite: {}, vaUnmeasured: [], aFile: {}
    },
    vaRegion: [ aRegion ],
    vaUnit: [{ sLabel: "test/alpha.test.js:10  plain adds a hundred" }]
  };
  const aReview = {
    sPath: "spec-coverage-review.md", bAbsent: false,
    aentryForRegion: new Map(), vaMalformed: [], vaStale: [], vaDischarged: []
  };
  const sOut = fsReport( aMap, aReview );
  expect( sOut ).toMatch( /^\(a\) Uncovered \(0\):$/m );
  expect( fvsSection( sOut, "(b)" )).toEqual([
    "  src/alpha.js:7-7",
    "    test  test/alpha.test.js:10  plain adds a hundred",
    "    owner spec  specs/alpha.md"
  ]);
});

describe( "spec-coverage-sid-lists-impact", () => {



});

// @proves s-g34sjl
// @proves s-a15jla
/* {#ut-3d8ojp} */ test( "statement and root reports list proving tests and executed regions", () => {
  faMeasure();
  const aModel = faContextModel( sDir ).aModel;
  const aMarker = aModel.vaMarker.find(( a ) => a.sId === "s-aaaaa1" );
  const aRoot = aModel.vaMarker.find(( a ) => a.sId === "s-rootaa" );
  const aCalls = aModel.vaCallTest.filter(( aCall ) => (
    aCall.vaStmt.some(( aStmt ) => [ "s-aaaaa1", "s-concl1" ].includes( aStmt.sId ))
  ));
  const aMap = {
    aLinks: { aModel },
    vaUnit: aCalls.map(( aCall ) => ({ vaCall: [ aCall ] })),
    vaRegion: aCalls.map(( aCall, nIndex ) => ({
      sPath: "src/alpha.js", nFirst: nIndex + 3, nLast: nIndex + 3,
      bStale: false, vnUnit: [ nIndex ]
    })),
    abTestStale: new Map(),
    aMeasurement: {
      sGranularity: "test", sRevision: "abc1234", bDirty: false,
      sTime, aSuite: {}
    }
  };
  const sOut = fsSid( aMap, aMarker );
  expect( sOut ).toContain( "tests proving it (1):" );
  expect( sOut ).toContain(
    "  " + aCalls[ 0 ].sPath + ":" + ( aCalls[ 0 ].nLine + 1 )
      + "  " + aCalls[ 0 ].sName
  );
  expect( sOut ).toContain( "regions those tests execute (1):" );
  expect( sOut ).toContain( "  src/alpha.js:3-3" );

  const sRootOut = fsSid( aMap, aRoot );
  expect( sRootOut ).toContain( "statements beneath it: s-concl1" );
  expect( sRootOut ).toContain( "tests proving it (1):" );
  expect( sRootOut ).toContain(
    "  " + aCalls[ 1 ].sPath + ":" + ( aCalls[ 1 ].nLine + 1 )
      + "  " + aCalls[ 1 ].sName
  );
  expect( sRootOut ).toContain( "regions those tests execute (1):" );
  expect( sRootOut ).toContain( "  src/alpha.js:4-4" );

  const aModelNoCalls = Object.assign( {}, aModel, { vaCallTest: [] });
  const aMapNoCalls = Object.assign( {}, aMap, {
    aLinks: { aModel: aModelNoCalls }, vaUnit: [], vaRegion: []
  });
  const aMarkerNoTest = aModel.vaMarker.find(( a ) => a.sId === "s-nottst" );
  expect( fsSid( aMapNoCalls, aMarkerNoTest ) )
    .toContain( "no test proves s-nottst\n" );
});

describe( "spec-coverage-review-never-hides", () => {

});


describe( "an unspecified region stays a finding for the architect until a "
  + "proving test runs it", () => {
  const fsEntryPlain = () => {
    const nLine = fnLineOf( sSourceAlpha, "z + 100" );
    return "* src/alpha.js:" + nLine + "-" + nLine + " "
      + fsHashForRegion( sSourceAlpha.split( "\n" ), nLine, nLine )
      + " unspecified — what is the hundred for\n";
  };

  // @proves s-vwvdtj
  /* {#ut-yr2osx} */ test( "run only by a test that proves nothing, it stays listed", () => {
    fWrite( "spec-coverage-review.md", fsEntryPlain());
    const aOut = faMeasure();
    expect( fvsGroup( aOut.sOut, "unspecified — findings for the architect" ))
      .toEqual([]);
    expect( fvsSection( aOut.sOut, "(b)" )).toContain(
      "  src/alpha.js:" + fnLineOf( sSourceAlpha, "z + 100" ) + "-"
        + fnLineOf( sSourceAlpha, "z + 100" )
    );
    expect( fvsSection( aOut.sOut, "(c)" )).toEqual([]);
  });

  // @proves s-vwvdtj
  /* {#ut-ke3qm8} */ test( "PAIRED: run by a test that proves a statement, it is "
    + "discharged", () => {
    fWrite( "spec-coverage-review.md", fsEntryPlain());
    fWrite( "test/plain.test.js", sTestPlainLinked );
    const aOut = faMeasure();
    expect( fvsGroup( aOut.sOut, "unspecified — findings for the architect" ))
      .toEqual([]);
    expect( fvsSection( aOut.sOut, "(c)" )).toEqual([ expect.stringContaining(
      "(discharged: a test now executes it; removable)"
    )]);
  });
});

describe( "spec-coverage-review-follows-moved-code", () => {
  const fsEntry = () => (
    "* " + fsRangeUnused() + " " + fsHashUnused()
    + " missing-test — owed a case\n"
  );


});


// @proves s-ba6b5c
/* {#ut-e7c5rw} */ test( "a review classification follows its hashed text after a line is inserted", () => {
  const sPath = "src/moved.js";
  const sOriginal = "const fzMoved = () => 1;\n";
  const sCurrent = "// inserted above the region\n" + sOriginal;
  const aRegion = {
    sPath, nFirst: 2, nLast: 2, vnUnit: [], vsIdStmt: []
  };
  const aMap = {
    aMeasurement: { aFile: { [ sPath ]: { sText: sCurrent }}},
    vaRegion: [ aRegion ]
  };
  const sEntry = "* " + sPath + ":1-1 "
    + fsHashForRegion( sOriginal.split( "\n" ), 1, 1 )
    + " missing-test — keep this classification\n";
  const aReview = faReview( sEntry, aMap, "spec-coverage-review.md" );
  expect( aReview.vaStale ).toEqual([]);
  expect( aReview.aentryForRegion.get( aRegion )).toMatchObject({
    sPath, nFirst: 1, sVerdict: "missing-test"
  });
});


describe( "spec-coverage-writes-only-tmp", () => {


  // @proves s-vn5mcf
  // @proves s-dokd3g
  // @proves s-qmobm8
  // @proves s-c4ht17
  /* {#ut-npynki} */ test( "with no measurement, --report, --sid and --file say so on stderr "
    + "and exit non-zero", () => {
    [[ "--report" ], [ "--sid", "s-aaaaa1" ], [ "--file", "src/alpha.js" ]]
      .forEach(( vsArg ) => {
        const aOut = faRun( vsArg );
        expect( aOut.z ).not.toBe( 0 );
        expect( aOut.sOut ).toBe( "" );
        expect( aOut.sErr ).toMatch( /measurement is unavailable or incompatible/ );
      });
  });
});


// @proves s-g4x1k4
// @proves s-1stcby
/* {#ut-6jky3h} */ test( "a project without a coverage declaration is rejected before setup", () => {
  fWriteConcord( sDir, {});
  let sOut = "";
  let sErr = "";
  const z = fzMain(
    [], sDir, ( s ) => { sOut += s;}, ( s ) => { sErr += s;}
  );
  expect( z ).toBe( 2 );
  expect( sOut ).toBe( "" );
  expect( sErr ).toBe( "spec-coverage: concord.json declares no coverage\n" );
  expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage" ))).toBe( false );
});

// @proves s-g4x1k4
// @proves s-1stcby
/* {#ut-zy0bmh} */ test( "a query without injected dependencies uses the default runner without running it", () => {
  faMeasure();
  let sOut = "";
  let sErr = "";
  const z = fzMain(
    [ "--report" ], sDir, ( s ) => { sOut += s;}, ( s ) => { sErr += s;}
  );
  expect( z ).toBe( 1 );
  expect( sOut ).toContain( "granularity: test" );
  expect( sErr ).toBe( "" );
});

describe( "a suite that does not run to completion keeps the previous "
  + "measurement", () => {
  // @proves s-9prjr2
  // @proves s-pycov2
  /* {#ut-0pqnb8} */ test( "jest erroring names the suite and exits non-zero", () => {
    faMeasure();
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    const aFake = faFakeDefault();
    aFake.web.bCrash = true;
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sOut ).toBe( "" );
    expect( aOut.sErr ).toMatch( /the web suite did not run to completion/ );
    expect( aOut.sErr ).toContain( "partial current-run coverage" );
    expect( aOut.sErr ).toContain( "no current-run coverage data was produced" );
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });

  // @proves s-9prjr2
  /* {#ut-mrxh2o} */ test( "a test file failing with no failing test names the suite", () => {
    const aFake = faFakeDefault();
    aFake.root.cRuntimeError = 1;
    aFake.root.vsPathError = [ "/x/test/dies.test.js" ];
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sErr ).toMatch( /the root suite did not run.*dies\.test\.js/ );
    expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage/measurement.json" )))
      .toBe( false );
  });

  // @proves s-ofznxe
  /* {#ut-y7bor2} */ test( "an interrupted suite preserves the previous measurement", () => {
    faMeasure();
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    const aFake = faFakeDefault();
    aFake.root.bInterrupted = true;
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sErr ).toContain( "the root suite did not run to completion"
      + " (the run was interrupted)" );
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });

  // @proves s-k77gwh
  /* {#ut-gxm5w6} */ test( "a web build that fails runs no suite, says so and exits non-zero",
  () => {
    faMeasure();
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    const runner = new FakeRunner( faFakeDefault());
    runner.fbCommand = ( sCommand ) => {
      runner.vsCall.push( sCommand );
      return false;
    };
    const aOut = faRun([], runner );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sOut ).toBe( "" );
    expect( aOut.sErr ).toBe( "spec-coverage: the command " + sCommandBuild
      + " failed; the previous measurement is kept\n" );
    expect( runner.vsCall ).toEqual([ sCommandBuild ]);
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });
});


// @proves s-ofznxe
/* {#ut-05gfpw} */ test( "a failed test run preserves the previous completed measurement", () => {
  faMeasure();
  const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
  const aFake = faFakeDefault();
  aFake.root.aCount.cFailed = 3;
  aFake.root.aCount.cPassed = 915;
  aFake.root.aCount.cSkipped = 0;
  const aOut = faMeasure( aFake );
  expect( aOut.z ).not.toBe( 0 );
  expect( aOut.sOut ).toBe( "" );
  expect( aOut.sErr ).toContain(
    "the root suite did not run to completion (915 passed, 3 failed, 0 skipped)"
  );
  expect( aOut.sErr ).toContain( "partial current-run coverage" );
  expect( aOut.sErr ).toContain( "source file(s)" );
  expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
});

// @proves s-pycov2
/* {#ut-pycov7} */ test( "partial coverage output includes available current-run counts", () => {
  const aPartial = faPartialCoverage( sDir, sDir, {
    aSummary: { cPassed: 2, cFailed: 1, cSkipped: 0 },
    aPartial: { cSourceFiles: 3, cExecutedLines: 12,
      cAttributedLines: 9, cAttributionGaps: 3,
      cCollectedItems: 4, cMappedItems: 3, cUnmappedItems: 1 }
  });
  expect( fsPartialCoverageText( "root", "one test failed", aPartial )).toContain(
    "3 source file(s), 12 executed line(s), 9 line(s) attributed to a test"
  );
  expect( fsPartialCoverageText( "root", "one test failed", aPartial )).toContain(
    "test identity mapping: 3/4 mapped; 1 unmapped"
  );
});

describe( "the measurement records the time it was taken", () => {
  // @proves s-y27nq4
  /* {#ut-hxc57m} */ test( "with no clock given, the time is the moment of measuring", () => {
    const sBefore = new Date().toISOString();
    let sOut = "";
    const runner = new FakeRunner( faFakeDefault());
    const z = fzMain(
      [], sDir, ( s ) => { sOut += s;}, () => {},
      { runner }
    );
    const sAfter = new Date().toISOString();
    expect( z ).toBe( 1 );
    expect( runner.vsCall ).toEqual([ sCommandBuild, "root", "web" ]);
    expect( sOut ).toContain( "granularity: test" );
    expect( sOut ).toContain( "(a) Uncovered" );
    expect( sOut ).toContain( "(b) Covered but unspecified" );
    expect( sOut ).toContain( "(c) Review file problems" );
    expect( sOut ).toContain( "(d) Unmeasured execution" );
    const sTimeTaken = fxJsonRead(
      fsPathAbs( "tmp/spec-coverage/measurement.json" )
    ).sTime;
    expect( sTimeTaken >= sBefore && sTimeTaken <= sAfter ).toBe( true );
  });
});


// @proves s-qxdm0w
/* {#ut-oqkmuu} */ test( "a suite prefers jest.config.js and falls back to package.json", () => {
  fWrite( "package.json", JSON.stringify({
    jest: { displayName: "package" }
  }));
  fWrite( "jest.config.js", "module.exports = { displayName: 'file' };\n" );
  const runner = new SuiteRunner( sDir, () => {});
  expect( runner.faConfigRead( sDir )).toEqual({ displayName: "file" });
  fs.unlinkSync( fsPathAbs( "jest.config.js" ));
  expect( runner.faConfigRead( sDir )).toEqual({ displayName: "package" });
  fWrite( "package.json", JSON.stringify({ name: "no-jest-config" }));
  expect( runner.faConfigRead( sDir )).toEqual({});
});

describe( "spec-coverage-declared-source — the source in scope is the "
  + "declared source", () => {
});

// @proves s-zrgt7e
/* {#ut-qms7s9} */ test( "spec-coverage-run-jest — a run starts the jest its run directory "
  + "resolves", () => {
  fWrite( "package.json", JSON.stringify({ jest: {}}));
  fWrite( "node_modules/jest/package.json", "{ \"name\": \"jest\" }\n" );
  fWrite( "node_modules/jest/bin/jest.js", [
    "const fs = require( \"fs\" );",
    "const path = require( \"path\" );",
    "fs.writeFileSync( path.join( __dirname, \"ran\" ), process.cwd() );",
    "fs.writeFileSync( path.join( __dirname, \"args\" ),",
    "  JSON.stringify( process.argv.slice( 2 )) );",
    ""
  ].join( "\n" ));
  const sDirRun = fsPathAbs( "tmp/spec-coverage/run/root" );
  fs.mkdirSync( sDirRun, { recursive: true });
  new SuiteRunner( sDir, () => {}).faRunSuite(
    { sSuite: "root", sDirRel: "." }, sDirRun
  );
  expect( fsRead( "node_modules/jest/bin/ran" )).toBe( sDir );
  expect( JSON.parse( fsRead( "node_modules/jest/bin/args" )))
    .not.toContain( "--runInBand" );
});


describe( "a measurement runs both suites, the web build first, with "
  + "coverage", () => {
  // @proves s-bi8reu
  // @proves s-sywry8
  /* {#ut-mj5p4x} */ test( "the build runs before the root suite and the web suite", () => {
    const runner = new FakeRunner( faFakeDefault());
    faRun([], runner );
    expect( runner.vsCall ).toEqual([ sCommandBuild, "root", "web" ]);
  });

  // @proves s-bi8reu
  // @proves s-qpkoc3
  /* {#ut-j7oxc1} */ test( "each suite keeps its own files, roots, transforms and setup "
    + "files, and adds coverage", () => {
    const aConfig = faConfigForSuite({
      aConfig: {
        roots: [ "<rootDir>/test" ],
        setupFilesAfterEnv: [ "<rootDir>/a.js", "<rootDir>/b.js" ],
        transform: {
          "^.+\\.jsx$": [ "<rootDir>/t.js", null ],
          "^.+\\.js$": [ "<rootDir>/u.js", { isolated: true } ]
        },
        testEnvironment: "node"
      },
      sDirSuite: "/w/pk",
      sDirRoot: "/w",
      sDirRun: "/w/tmp/spec-coverage/run/web",
      sSuite: "web",
      sPathSetup: "/w/scripts/spec-coverage-setup.js",
      sPathReporter: "/w/scripts/spec-coverage-reporter.js",
      sPathTransform: "/w/scripts/spec-coverage-transform.js",
      sPathEnvironment: "/w/scripts/spec-coverage-environment.js"
    });
    expect( aConfig ).toMatchObject({
      rootDir: "/w",
      roots: [ "/w/pk/test" ],
      setupFilesAfterEnv: [
        "/w/pk/a.js", "/w/pk/b.js", "/w/scripts/spec-coverage-setup.js"
      ],
      transform: {
        "^.+\\.jsx$": [ "/w/scripts/spec-coverage-transform.js", {
          sPathInner: "/w/pk/t.js", xConfigInner: {}
        }],
        "^.+\\.js$": [ "/w/scripts/spec-coverage-transform.js", {
          sPathInner: "/w/pk/u.js", xConfigInner: { isolated: true }
        }],
        "^.+$": [ "/w/scripts/spec-coverage-transform.js", {
          sPathInner: null, xConfigInner: {}
        }]
      },
      testEnvironment: "/w/scripts/spec-coverage-environment.js",
      testTimeout: 30000,
      collectCoverage: true,
      coverageDirectory: "/w/tmp/spec-coverage/run/web/coverage"
    });
  });
});

// @proves s-aw1u7o
/* {#ut-8u9o1m} */ test( "no other command runs the coverage map", () => {
  const aPackage = JSON.parse(
    fs.readFileSync( path.join( sDirRepo, "package.json" ), "utf8" )
  );
  expect( aPackage.scripts[ "spec-coverage" ])
    .toBe( "bin/concord spec-coverage" );
  const vsOther = Object.entries( aPackage.scripts )
    .filter(( tEntry ) => tEntry[ 0 ] !== "spec-coverage" )
    .map(( tEntry ) => tEntry[ 1 ])
    .concat( JSON.stringify( aPackage.jest ));
  vsOther.forEach(( s ) => expect( s ).not.toMatch( /spec-coverage/ ));
});


// @proves s-5d2c66
/* {#ut-xljzd5} */ test( "a test file changed since the measurement marks its execution evidence stale", () => {
  expect( faMeasure().z ).toBe( 1 );
  expect( faMapRead().vaRegion.some(( a ) => a.bStale )).toBe( false );
  fWrite( "test/alpha.test.js", fsRead( "test/alpha.test.js" ) + "// changed\n" );
  faRun([ "--report" ]);
  const aMap = faMapRead();
  expect( aMap.vaRegion.filter(( a ) => (
    a.sPath === "src/alpha.js" && a.nAttribution !== undefined
  )).some(( a ) => a.bStale )).toBe( true );
  const aFile = faRun([ "--file", "src/alpha.js" ]);
  expect( aFile.sOut ).toMatch(
    /test\/alpha\.test\.js:.*\[stale measurement\]/
  );
  const aSid = faRun([ "--sid", "s-aaaaa1" ]);
  expect( aSid.sOut ).toMatch(
    /test\/alpha\.test\.js:.*\[stale measurement\]/
  );
});

// @proves s-y27nq4
/* {#ut-mh20p2} */ test( "the report fails when any finding list is nonempty", () => {
  fWrite( "spec-coverage-review.md", "* src/alpha.js:1-1 0000000 "
    + "missing-test — stale\n* src/x.js:1-2 bad\n" );
  faMeasure();
  const aOut = faRun([ "--report" ]);
  expect( aOut.z ).toBe( 1 );
  expect( fvsSection( aOut.sOut, "(a)" ).length ).toBeGreaterThan( 0 );
  expect( fvsSection( aOut.sOut, "(b)" ).length ).toBeGreaterThan( 0 );
  expect( fvsSection( aOut.sOut, "(c)" ).length ).toBe( 2 );

  const aMeasurement = JSON.parse(
    fsRead( "tmp/spec-coverage/measurement.json" )
  );
  aMeasurement.vaRegion = [];
  aMeasurement.vaUnit = [];
  aMeasurement.vaUnmeasured = [];
  aMeasurement.aFile = {};
  aMeasurement.aTestFile = {};
  fWrite( "tmp/spec-coverage/measurement.json", JSON.stringify( aMeasurement ));
  fWrite( "spec-coverage-review.md", "" );
  const aClean = faRun([ "--report" ]);
  expect( aClean.z ).toBe( 0 );
  expect( aClean.sOut ).toMatch( /\(a\) Uncovered \(0\)/ );
});



// @proves s-kmdwax
/* {#ut-zjjmpy} */ test( "--file outside the source in scope is named on stderr", () => {
  faMeasure();
  [ "test/alpha.test.js", "README.md", "src/never.test.js" ]
    .forEach(( sPath ) => {
      const aOut = faRun([ "--file", sPath ]);
      expect( aOut.z ).not.toBe( 0 );
      expect( aOut.sOut ).toBe( "" );
      expect( aOut.sErr ).toContain( sPath );
    });
  const aNoPath = faRun([ "--file" ]);
  expect( aNoPath.z ).toBe( 1 );
  expect( aNoPath.sErr ).toContain( "undefined is not source in scope" );
});

// @proves s-9prjr2
// @proves s-vc6f91
/* {#ut-8p2w6k} */ test( "suite error formatting survives circular runner errors", () => {
  const aError = { name: "RunnerError" };
  aError.error = aError;
  const aSummary = faSummaryForResults({
    numPassedTests: 0, numFailedTests: 0, numPendingTests: 0,
    numRuntimeErrorTestSuites: 1, testResults: [{
      testFilePath: "test/runner.test.js", testExecError: aError,
      testResults: [{
        status: "failed", fullName: "test assertion",
        failureMessages: [ "expected value, received other value" ]
      }]
    }]
  });
  expect( aSummary.vsPathSuiteError ).toEqual([ "test/runner.test.js" ]);
  expect( aSummary.vsSuiteError ).toEqual([ "RunnerError" ]);
  expect( aSummary.vaTestFailure ).toEqual([{
    sPathTest: "test/runner.test.js",
    sName: "test assertion",
    vsMessage: [ "expected value, received other value" ]
  }]);
});
