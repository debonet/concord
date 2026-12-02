"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { pathToFileURL } = require( "url" );
const crypto = require( "crypto" );
const { createInstrumenter } = require( "istanbul-lib-instrument" );
const { SourceMapGenerator } = require( "source-map" );
const { fzMain } = require( "../scripts/spec-coverage.js" );
const { faContextModel } = require( "../scripts/spec-map.js" );
const SpecCoverageReporter = require( "../scripts/spec-coverage-reporter.js" );
const {
  fsPathWindow, fxJsonRead, faRecordForResult, fxMapForSource, SourceIndex,
  LineUnits, fvaPosStmtForSource, fbPathInScope
} = require( "../scripts/spec-coverage-collect.js" );
const {
  sKeyTest, fsPathSpawnLog, fsDirV8ForTest, fvzCount, favzSnapshot, favzRaised,
  fvnLineFrameForStack, fvaSourcePositionFrameForStack
} = require( "../scripts/spec-coverage-window.js" );
const { TestWindows } = require( "../scripts/spec-coverage-window-tracker.js" );
const {
  fWrappedCallback, sKeyHits, fRecord, faSnapshot, faRaisedForCallsite
} = require(
  "../scripts/spec-coverage-context.js"
);
const {
  createTransformer, faOutputForResult
} = require( "../scripts/spec-coverage-transform.js" );
const {
  faConfigForSuite, fsHashForRegion, SuiteRunner, faMeasurementForRecords,
  fsEnvironmentResolved, fsPathModuleResolved, fvsUntracedBashCommand
} = require( "../scripts/spec-coverage-measure.js" );
const {
  ChildCoverage, fvzCountForOffsets
} = require( "../scripts/spec-coverage-v8.js" );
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
    aTracker = require( "../scripts/spec-coverage-window-tracker.js" );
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

// @proves s-igoasz@b481867
/* {#t-u1rb52} */ test( "a source whose comment names an unreadable source map has no map", () => {
  const sText = "const value = 1;\n//# sourceMappingURL=missing.map\n";
  const sPath = fsPathAbs( "src/missing-map.js" );
  fWrite( "src/missing-map.js", sText );
  expect( fxMapForSource( sText, sPath )).toBe( null );
});

// @proves s-m3tqg6@8e17ef1
/* {#t-i5sd50} */ test( "an in-scope source carrying an inline map is attributed in its own "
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

// @proves s-m3tqg6@8e17ef1
/* {#t-1b85li} */ test( "a source-map entry at a different original column still assigns its source line", () => {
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

// @proves s-m3tqg6@8e17ef1
// @proves s-u50lci@d3d85f7
/* {#t-saufzc} */ test( "a generated bundle maps a different original column to its executable source line", () => {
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

// @proves s-ddknwk@bad1045
// @proves s-ujk1xp@559fff0
/* {#t-3iqwvs} */ test( "the same unmeasured command started by two tests names both tests", () => {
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

// @proves s-wnf4e0@7f60a75
/* {#t-qzv065} */ test( "test.each expansions at one source line share one test unit", () => {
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

// @proves s-29p08w@bc0c3e4
/* {#t-4mzymb} */ test( "an executable extensionless Node launcher is source in scope", () => {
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

// @proves s-poh5ca@ed6d98c
/* {#t-eynsyh} */ test( "a transformer that shifts source lines without a map is rejected", async () => {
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

// @proves s-poh5ca@ed6d98c
// @proves s-m3tqg6@8e17ef1
/* {#t-bccvt4} */ test( "a transformer that shifts source lines can provide a source map", async () => {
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

// @proves s-b2m4a7@f29ac23
/* {#t-2jl1rm} */ test( "async transformer processing and cache keys are used", async () => {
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

// @proves s-itmj4d@3ddad3d
/* {#t-fcrto6} */ test( "the suite runner records the revision and dirty state returned by git", () => {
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

// @proves s-itmj4d@3ddad3d
/* {#t-dzycwa} */ test( "the suite runner treats absent git output as a clean empty revision", () => {
  expect( new SuiteRunner( sDir, () => {}, () => ({})).ftGit()).toEqual({
    sRevision: "", bDirty: false
  });
});

// @proves s-t0k0n2@4174e13
// @proves s-l38b55@a9d4313
/* {#t-l5xwgs} */ test( "a record without unmeasured entries contributes none", () => {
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

/* {#t-0i8gq1} */ test( "the per-test window setup can create its tracker", () => {
  const windows = new TestWindows();
  windows.sDirRun = sDir;
  expect( windows.sDirRun ).toBe( sDir );
  expect( windows.avzBefore ).toEqual({});
  expect( windows.vaTest ).toEqual([]);
  expect( windows.sPathTest ).toBe( null );
});

// @proves s-l38b55@a9d4313
/* {#t-2ebl5q} */ test( "coverage windows count statements and report only positive deltas", () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-uey5in} */ test( "coverage windows retain only stack frames in the test file", () => {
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

// @proves s-yzz1r5@8c1f740
/* {#t-1hb33w} */ test( "source hit maps report only positive per-test deltas", () => {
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

// @proves s-mrpnyc@03b594d
// @proves s-ztq1ar@d53bcb8
/* {#t-r75pvl} */ test.each([
  [ "recorder plus test-tree", false ],
  [ "recorder and source", true ]
])(
  "a test window treats %s deltas as incomplete only when source activity is untracked",
  ( sKind, bExpected ) => {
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
      if( sKind === "recorder and source" ){
        aCoverage[ sPathSource ] = { s: { 0: 0 }};
      }
      globalThis.__coverage__ = aCoverage;
      globalThis[ sKeyHits ] = { faHitsForCallsite: () => ({}) };
      globalThis[ Symbol.for( sKeyTest )] = 31;
      globalThis[ sCircusKey ] = {
        currentlyRunningTest: {
          asyncError: { stack: `Error\n at body (${sPathTest}:451:3)` }
        }
      };
      windows.sDirRun = sDir;
      windows.fOpen();
      aCoverage[ sPathContext ].s[ 0 ] = 1;
      aCoverage[ sPathSetup ].s[ 0 ] = 1;
      aCoverage[ sPathTestSupport ].s[ 0 ] = 1;
      if( sKind === "recorder and source" ){
        aCoverage[ sPathSource ].s[ 0 ] = 1;
      }
      windows.fClose();
      expect( windows.vaTest[ 0 ].bAttributionIncomplete ).toBe( bExpected );
      expect( windows.vaTest[ 0 ].avzRaised ).toEqual({});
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

// @proves s-ztq1ar@d53bcb8
/* {#t-w5ux4k} */ test.each([
  [ "coverage recorder", String.raw`C:\repo\scripts\spec-coverage-window.js`, false ],
  [ "window tracker", "/repo/scripts/spec-coverage-window-tracker.js", false ],
  [ "test tree", "/repo/test/support.js", false ],
  [ "application source", "/repo/src/application.js", true ]
])(
  "source-delta detection ignores the %s and flags application code",
  ( _sKind, sPath, bExpected ) => {
    const { fbHasUnattributedSourceDelta: fbDetect } =
      faSetupForInstrumentedTest();
    expect( fbDetect({ [ sPath ]: [ 0, 1 ] }))
      .toBe( bExpected );
  }
);

// @proves s-yzz1r5@8c1f740
/* {#t-rf4z9k} */ test( "a normal test event opens and closes without an async stack", () => {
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

// @proves s-mrpnyc@03b594d
/* {#t-p6wg87} */ test( "ordinary test windows exclude hooks but reject untracked body source", () => {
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

// @proves s-yzz1r5@8c1f740
/* {#t-xkao5b} */ test( "a hook-only source delta sits outside the ordinary test window", () => {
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

// @proves s-mrpnyc@03b594d
/* {#t-j3y9kh} */ test( "a test window without Circus state writes an empty frame list", () => {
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

// @proves s-kmo08a@7b1a38d
/* {#t-2z56ph} */ test( "source that neither instrumenter can parse has no statement positions", () => {
  expect( fvaPosStmtForSource( "const = ;", "broken.js" )).toEqual([]);
});

// @proves s-3afft9@70990f2
/* {#t-tep3n4} */ test( "a malformed V8 file URL contributes no child coverage", () => {
  const index = { fxMap(){ throw new Error( "malformed URL must be skipped" );} };
  expect(() => new ChildCoverage( sDir, sDir, index ).fAddScript(
    {}, { url: "file://%ZZ", functions: [] }, 0
  )).not.toThrow();
});

// @proves s-3afft9@70990f2
/* {#t-8flymc} */ test( "a V8 URL whose source is unavailable contributes no coverage", () => {
  const units = new LineUnits();
  const sPathMissing = path.join( sDir, "src", "removed-before-collection.js" );
  new ChildCoverage( sDir, sDir, new SourceIndex() ).fAddScript(
    units,
    { url: pathToFileURL( sPathMissing ).href, functions: [] },
    0
  );
  expect( units.aasnForPath.size ).toBe( 0 );
});

/* {#t-zx9p1w} */ test( "a concurrent test with a source identity and no hit deltas does not borrow aggregate coverage", () => {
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

// @proves s-l8hvhd@579f511
/* {#t-dfvjqg} */ test( "statement counts use the innermost V8 range and zero outside ranges", () => {
  expect( fvzCountForOffsets([ 2, 9, 11 ], [{ ranges: [
    { startOffset: 0, endOffset: 8, count: 5 },
    { startOffset: 0, endOffset: 10, count: 2 }
  ]}])).toEqual([ 5, 2, 0 ]);
});

// @proves s-2hdwqq@361af62
/* {#t-wg4mdq} */ test( "a V8 dump without results contributes no lines", () => {
  const sDirV8 = fsDirV8ForTest( sDir, "test/empty-v8.test.js" );
  fs.mkdirSync( sDirV8, { recursive: true });
  fs.writeFileSync( path.join( sDirV8, "coverage-empty.json" ), "{}" );
  const units = new LineUnits();
  expect( new ChildCoverage( sDir, sDir, new SourceIndex())
    .fcAddDir( units, sDirV8, 0 )).toBe( 1 );
  expect( units.aasnForPath.size ).toBe( 0 );
});

// @proves s-2hdwqq@361af62
/* {#t-b0en9n} */ test( "malformed V8 result and function values are ignored", () => {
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

// @proves s-ddknwk@bad1045
/* {#t-xy5zfo} */ test( "Bash commands that discard tracing are listed as unmeasured", () => {
  expect( fvsUntracedBashCommand([
    "__CONCORD_COV__/repo/test/run.sh:4__ env -i bash child.sh",
    "__CONCORD_COV__/repo/test/run.sh:5__ bash traced-child.sh",
    ""
  ].join( "\n" ))).toEqual([ "env -i bash child.sh" ]);
});

// @proves s-2hdwqq@361af62
/* {#t-lrfp2t} */ test( "a V8 script with no function ranges attributes no execution", () => {
  const sPathSource = fsPathAbs( "src/no-functions.js" );
  fWrite( "src/no-functions.js", "const value = 1;\n" );
  const units = new LineUnits();
  new ChildCoverage( sDir, sDir, new SourceIndex()).fAddScript(
    units, { url: pathToFileURL( sPathSource ).href }, 0
  );
  expect( units.faFile( 1 )[ "src/no-functions.js" ].avnUnitForLine )
    .toEqual({});
});

// @proves s-yzz1r5@8c1f740
/* {#t-6fkgn7} */ test( "a child run without a test key is attributed to its test file", () => {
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

// @proves s-1lktaq@64cbd78
/* {#t-5eix25} */ test( "an unknown Jest environment name is passed through to Jest", () => {
  expect( fsEnvironmentResolved( "concord-missing-environment", sDir ))
    .toBe( "concord-missing-environment" );
});

// @proves s-bi8reu@bf16aef
/* {#t-8cew6u} */ test( "an unknown transform module resolves to its suite-relative path", () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-sobme4} */ test( "a suite transformer can return a source map", async () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-wdjqvv} */ test( "a suite transform makes otherwise unparseable source instrumentable", async () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-4ytr4e} */ test( "the instrumentation guard leaves ordinary increments alone", async () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-m6nct0} */ test( "the coverage recorder module does not recursively record itself", async () => {
  const transformer = await createTransformer({
    sPathInner: null, xConfigInner: {}
  });
  const aResult = transformer.process( "const n = 1;", path.join(
    __dirname, "..", "scripts", "spec-coverage-context.js"
  ), {
    instrument: true,
    config: { rootDir: sDirRepo },
    configString: "fixture",
    supportsDynamicImport: true,
    supportsExportNamespaceFrom: true,
    supportsStaticESM: true,
    supportsTopLevelAwait: true
  });
  expect( aResult.code ).not.toContain( "globalThis.__concordCoverageRecord(" );
  expect( aResult.code ).toContain( "typeof cov_" );
});

// @proves s-m3tqg6@8e17ef1
/* {#t-n3h5lm} */ test( "cache keys cover absent, plain and default-exported transformers", async () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-70xcgd} */ test( "a transform result without code retains the processed input", () => {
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

// @proves s-l38b55@a9d4313
// @proves s-yzz1r5@8c1f740
// @proves s-e31j3s@8308811
// @proves s-2ievqg@7a7a4e9
// @proves s-4ppmq1@37f49d5
// @proves s-ficxlp@91445c0
describe( "spec-coverage-attributes-lines-to-statements", () => {
  // @proves s-sb9jpz@01202c6
  /* {#t-vmu01k} */ test( "an unresolvable runtime test invocation fails and preserves the last measurement", () => {
    expect( faMeasure().z ).toBe( 0 );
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

  // @proves s-ztq1ar@d53bcb8
  /* {#t-pzc0ap} */ test( "unattributed source execution fails and preserves the last measurement", () => {
    expect( faMeasure().z ).toBe( 0 );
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

  // @proves s-wnf4e0@7f60a75
  /* {#t-bwea2r} */ test( "same-line test calls map execution to their own callsites", () => {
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
    expect( faMeasure( aFake ).z ).toBe( 0 );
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

  // @proves s-sb9jpz@01202c6
  /* {#t-0t386k} */ test( "line-only frames resolve a unique call and reject ambiguity", () => {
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
    expect( faMeasure( aFake ).z ).toBe( 0 );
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
    expect( faMeasure( aFake ).z ).toBe( 0 );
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

  /* {#t-mxggnu} */ test( "each executed region names the tests that ran it and what they "
    + "prove", () => {
    expect( faMeasure().z ).toBe( 0 );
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
        [ "vnTest", "vsIdStmt", "vsOwner" ]
      );
    });
  });

  /* {#t-rn1tjl} */ test( "a line run while the file loads is attributed to every test in "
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

  /* {#t-lj2q22} */ test( "a line run by some but not all of a file's tests names exactly "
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
    expect( faMeasure( aFake ).z ).toBe( 0 );
    const aRegion = faRegionAt(
      faMapRead(), "src/alpha.js", fnLineOf( sSourceAlpha, "const z =" )
    );
    expect( aRegion.vsTest.slice().sort()).toEqual([
      "test/trio.test.js:3  sums once",
      "test/trio.test.js:6  sums twice"
    ]);
  });

  /* {#t-5cf0yi} */ test( "every output states the granularity", () => {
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

// @proves s-sy3erx@af25b4e
/* {#t-q4i8j4} */ test( "--file prints every region of the file with its attribution", () => {
  faMeasure();
  const aOut = faRun([ "--file", "src/alpha.js" ]);
  const nLine = fnLineOf( sSourceAlpha, "const z =" );
  expect( aOut.z ).toBe( 0 );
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

// @proves s-m9434k@ce26ae6
/* {#t-1udr1p} */ test( "--file names a source file added since the measurement as not in "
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

// @proves s-nk7r14@3eaebff
/* {#t-h1wo7r} */ test( "an unrecognised argument prints usage on stderr, runs nothing and "
  + "exits 2", () => {
  const aOut = faRun([ "--bogus" ]);
  expect( aOut.z ).toBe( 2 );
  expect( aOut.sOut ).toBe( "" );
  expect( aOut.sErr ).toMatch( /unknown argument --bogus.*--report/ );
  expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage" ))).toBe( false );
});

// @proves s-toq51s@2181080
// @proves s-3dd31f@d5db4b0
// @proves s-pbndjp@923120d
// @proves s-pmq9t1@b4e0844
// @proves s-ii54an@ee79563
// @proves s-6qaxu0@d176234
describe( "spec-coverage-reports-uncovered-region", () => {
  /* {#t-un3j77} */ test( "a function no test calls and every line of an unloaded file are "
    + "listed uncovered", () => {
    const aOut = faMeasure();
    expect( aOut.z ).toBe( 0 );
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

  /* {#t-jvpl25} */ test( "the source in scope is src, packages/*/src, scripts and eval, "
    + "without tests or node_modules", () => {
    const sOut = faMeasure().sOut;
    expect( sOut ).toContain( "scripts/tool.js:1-1" );
    expect( sOut ).toContain( "eval/probe.js:1-1" );
    expect( sOut ).toContain( "packages/pk/src/p.js:1-1" );
    expect( sOut ).not.toContain( "never.test.js" );
    expect( sOut ).not.toContain( "node_modules" );
  });

  // @proves s-itmj4d@3ddad3d
  /* {#t-wde2ol} */ test( "the report opens with the measurement and the suite counts, then "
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

// @proves s-ujk1xp@559fff0
describe( "the report lists unmeasured execution", () => {
  /* {#t-l2m58j} */ test( "a process started without the measurement's settings, a Node.js "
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

  /* {#t-eb5bhm} */ test( "an empty list says so", () => {
    const sOut = faMeasure().sOut;
    expect( sOut ).toMatch( /^\(d\) Unmeasured execution \(0\):\n {2}none$/m );
  });
});

// @proves s-f728ge@d0bf2e9
// @proves s-xd7yc0@45836a2
// @proves s-pbndjp@923120d
describe( "spec-coverage-reports-covered-unspecified", () => {
  /* {#t-68lgdx} */ test( "a region run only by a test proving nothing is listed with that "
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

  /* {#t-t22qkk} */ test( "a test named for a case listed under a Required heading but "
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

  // @proves s-1ysu8b@c74f545
  /* {#t-kaagmo} */ test( "adding a proof link without remeasurement leaves stale "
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
    expect( aOut.z ).toBe( 0 );
    expect( fvsSection( aOut.sOut, "(b)" )).toEqual([
      "  src/alpha.js:18-18  [stale measurement]",
      "    test  test/plain.test.js  (unmapped test invocation: "
        + "plain adds a hundred)  [stale measurement]"
    ]);
    expect( aOut.sOut ).toMatch( /^\(b\) Covered but unspecified \(1\):$/m );
  });
});

// @proves s-q18fnp@16fcb05
// @proves s-g34sjl@00728c3
// @proves s-a15jla@46efff6
// @proves s-0295lu@4b88f3f
// @proves s-lhwdqe@03f70a8
describe( "spec-coverage-sid-lists-impact", () => {
  /* {#t-hz4ze6} */ test( "a proved statement prints its tests and the regions they run", () => {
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

  /* {#t-gzzc7m} */ test( "a root prints the regions of its conclusions' tests", () => {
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

  /* {#t-ope517} */ test( "a statement no test proves says so and exits 0", () => {
    faMeasure();
    const aOut = faRun([ "--sid", "s-nottst" ]);
    expect( aOut.z ).toBe( 0 );
    expect( aOut.sOut ).toContain( "no test proves s-nottst\n" );
  });

  /* {#t-cf7amt} */ test( "an unmarked or duplicate id prints nothing and exits non-zero", () => {
    faMeasure();
    [ "s-zzzzzz", "s-dupdup" ].forEach(( sId ) => {
      const aOut = faRun([ "--sid", sId ]);
      expect( aOut.z ).not.toBe( 0 );
      expect( aOut.sOut ).toBe( "" );
      expect( aOut.sErr ).toContain( sId );
    });
  });
});

// @proves s-kp5fav@f34662e
// @proves s-8ixmxa@32915a9
// @proves s-vqckkr@0e48f69
// @proves s-4ne8xs@f3e543e
// @proves s-xk9tq1@fa0d181
describe( "spec-coverage-review-never-hides", () => {
  /* {#t-0ulmzt} */ test( "classified regions stay listed under their verdicts with their "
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
    expect( aOut.z ).toBe( 0 );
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

  /* {#t-uucfcw} */ test( "no verdict exempts a region: any other verdict is a malformed "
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

// @proves s-m0ujxb@03a5d5b
// @proves s-knvuxk@5a76433
/* {#t-0y1ick} */ test( "a bullet opening with a path and range in another form is "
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

// @proves s-vwvdtj@26b11d4
describe( "an unspecified region stays a finding for the architect until a "
  + "proving test runs it", () => {
  const fsEntryPlain = () => {
    const nLine = fnLineOf( sSourceAlpha, "z + 100" );
    return "* src/alpha.js:" + nLine + "-" + nLine + " "
      + fsHashForRegion( sSourceAlpha.split( "\n" ), nLine, nLine )
      + " unspecified — what is the hundred for\n";
  };

  /* {#t-yr2osx} */ test( "run only by a test that proves nothing, it stays listed", () => {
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

  /* {#t-ke3qm8} */ test( "PAIRED: run by a test that proves a statement, it is "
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

// @proves s-ba6b5c@a60801b
// @proves s-jr9fxe@0517598
describe( "spec-coverage-review-follows-moved-code", () => {
  const fsEntry = () => (
    "* " + fsRangeUnused() + " " + fsHashUnused()
    + " missing-test — owed a case\n"
  );

  /* {#t-qqyp2m} */ test( "an entry still applies after lines are inserted above its "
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

  // @proves s-knvuxk@5a76433
  /* {#t-zrcwma} */ test( "PAIRED: after the region's text is edited the entry is stale and "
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

// @proves s-jr9fxe@0517598
// @proves s-knvuxk@5a76433
/* {#t-36p34n} */ test( "an entry matching only blank source lines is stale", () => {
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

// @proves s-2ggdsa@c4eed56
/* {#t-bz9rc6} */ test( "spec-coverage-review-discharged-listed — an entry whose region a test "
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

// @proves s-vn5mcf@35ccc16
// @proves s-dokd3g@edd7c92
// @proves s-qmobm8@0f37080
// @proves s-c4ht17@d637c42
describe( "spec-coverage-writes-only-tmp", () => {
  /* {#t-rcis2u} */ test( "a measurement and every query write nothing outside "
    + "tmp/spec-coverage/", () => {
    fWrite( "data/state.json", "{}\n" );
    fWrite( "package.json", "{ \"name\": \"fixture\" }\n" );
    fWrite( "jest.config.js", "module.exports = {};\n" );
    fWrite( "implementation_notes/alpha.md", "# note\n" );
    fWrite( "spec-coverage-review.md", "* " + fsRangeUnused() + " "
      + fsHashUnused() + " missing-test — owed\n" );
    const vsBefore = fvsTree( sDir );
    expect( faMeasure().z ).toBe( 0 );
    faRun([ "--report" ]);
    faRun([ "--sid", "s-aaaaa1" ]);
    faRun([ "--file", "src/alpha.js" ]);
    expect( fvsTree( sDir )).toEqual( vsBefore );
    expect( fs.readdirSync( fsPathAbs( "tmp/spec-coverage" )).sort())
      .toEqual([ "map.json", "measurement.json", "run" ]);
  });

  /* {#t-kwz172} */ test( "a new measurement replaces the previous one", () => {
    faMeasure();
    const aFake = faFakeDefault();
    aFake.root.aCount.cPassed = 9;
    faMeasure( aFake );
    expect( fxJsonRead( fsPathAbs( "tmp/spec-coverage/measurement.json" ))
      .aSuite.root.cPassed ).toBe( 9 );
  });

  /* {#t-npynki} */ test( "with no measurement, --report, --sid and --file say so on stderr "
    + "and exit non-zero", () => {
    [[ "--report" ], [ "--sid", "s-aaaaa1" ], [ "--file", "src/alpha.js" ]]
      .forEach(( vsArg ) => {
        const aOut = faRun( vsArg );
        expect( aOut.z ).not.toBe( 0 );
        expect( aOut.sOut ).toBe( "" );
        expect( aOut.sErr ).toMatch( /no completed measurement/ );
      });
  });
});

// @proves s-zstgty@57da9d2
// @proves s-w8ivpb@ffb0e3a
/* {#t-biutq5} */ test( "a malformed project config is rejected before setting up a runner", () => {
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

// @proves s-4j8qm7@89b7c16
/* {#t-6jky3h} */ test( "a project without a coverage declaration is rejected before setup", () => {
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

/* {#t-zy0bmh} */ test( "a query without injected dependencies uses the default runner without running it", () => {
  faMeasure();
  let sOut = "";
  let sErr = "";
  const z = fzMain(
    [ "--report" ], sDir, ( s ) => { sOut += s;}, ( s ) => { sErr += s;}
  );
  expect( z ).toBe( 0 );
  expect( sOut ).toContain( "granularity: test" );
  expect( sErr ).toBe( "" );
});

// @proves s-9prjr2@7f0aa6a
describe( "a suite that does not run to completion keeps the previous "
  + "measurement", () => {
  /* {#t-0pqnb8} */ test( "jest erroring names the suite and exits non-zero", () => {
    faMeasure();
    const sBefore = fsRead( "tmp/spec-coverage/measurement.json" );
    const aFake = faFakeDefault();
    aFake.web.bCrash = true;
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sOut ).toBe( "" );
    expect( aOut.sErr ).toMatch( /the web suite did not run to completion/ );
    expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
  });

  /* {#t-mrxh2o} */ test( "a test file failing with no failing test names the suite", () => {
    const aFake = faFakeDefault();
    aFake.root.cRuntimeError = 1;
    aFake.root.vsPathError = [ "/x/test/dies.test.js" ];
    const aOut = faMeasure( aFake );
    expect( aOut.z ).not.toBe( 0 );
    expect( aOut.sErr ).toMatch( /the root suite did not run.*dies\.test\.js/ );
    expect( fs.existsSync( fsPathAbs( "tmp/spec-coverage/measurement.json" )))
      .toBe( false );
  });

  // @proves s-9prjr2@7f0aa6a
  /* {#t-y7bor2} */ test( "an interrupted suite preserves the previous measurement", () => {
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

  // @proves s-k77gwh@280fec1
  /* {#t-gxm5w6} */ test( "a web build that fails runs no suite, says so and exits non-zero",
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

// @proves s-itmj4d@3ddad3d
/* {#t-trs1jw} */ test( "the measurement records revision, dirtiness, time and counts", () => {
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

// @proves s-vhve0l@af4d898
/* {#t-05gfpw} */ test( "a failed test run preserves the previous completed measurement", () => {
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
  expect( fsRead( "tmp/spec-coverage/measurement.json" )).toBe( sBefore );
});

// @proves s-itmj4d@3ddad3d
describe( "the measurement records the time it was taken", () => {
  /* {#t-hxc57m} */ test( "with no clock given, the time is the moment of measuring", () => {
    const sBefore = new Date().toISOString();
    const z = fzMain(
      [], sDir, () => {}, () => {},
      { runner: new FakeRunner( faFakeDefault()) }
    );
    const sAfter = new Date().toISOString();
    expect( z ).toBe( 0 );
    const sTimeTaken = fxJsonRead(
      fsPathAbs( "tmp/spec-coverage/measurement.json" )
    ).sTime;
    expect( sTimeTaken >= sBefore && sTimeTaken <= sAfter ).toBe( true );
  });
});

/* {#t-9ah23x} */ test( "the real runner's web build runs the checkout's build:web script "
  + "and reports whether it succeeded", () => {
  const runner = new SuiteRunner( sDir, () => {});
  fWrite( "package.json", JSON.stringify({
    scripts: { "build:web": "node -e \"process.exit( 0 )\"" }
  }));
  expect( runner.fbCommand( sCommandBuild )).toBe( true );
  fWrite( "package.json", JSON.stringify({
    scripts: { "build:web": "node -e \"process.exit( 3 )\"" }
  }));
  expect( runner.fbCommand( sCommandBuild )).toBe( false );
});

// @proves s-qxdm0w@b37b412
/* {#t-oqkmuu} */ test( "a suite prefers jest.config.js and falls back to package.json", () => {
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

// @proves s-sywry8@9ecbcbb
describe( "spec-coverage-declared-source — the source in scope is the "
  + "declared source", () => {
  /* {#t-d0fom9} */ test( "a measurement holds the files under the declared source only, and "
    + "--file outside it names the declared directories", () => {
    fWriteConcord( sDir, {
      aCoverage: {
        ...aCoverageFixture, source_directories: [ "lib/*" ]
      }
    });
    fWrite( "lib/one/l.js", sSourceSmall );
    fWrite( "lib/top.js", sSourceSmall );
    expect( faMeasure().z ).toBe( 0 );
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

// @proves s-zrgt7e@a066ef0
/* {#t-qms7s9} */ test( "spec-coverage-run-jest — a run starts the jest its run directory "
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

// @proves s-xd7yc0@45836a2
// @proves s-4jegoj@05acd9f
/* {#t-42fcdv} */ test( "the command run as a script prints the report of the last "
  + "measurement and exits 0", () => {
  faMeasure();
  const aResult = spawnSync( sPathSpecCoverage, [ "--report" ], {
    cwd: sDir, encoding: "utf8"
  });
  expect( aResult.status ).toBe( 0 );
  expect( aResult.stdout ).toBe( faRun([ "--report" ]).sOut );
});

// @proves s-bi8reu@bf16aef
describe( "a measurement runs both suites, the web build first, with "
  + "coverage", () => {
  // @proves s-sywry8@9ecbcbb
  /* {#t-mj5p4x} */ test( "the build runs before the root suite and the web suite", () => {
    const runner = new FakeRunner( faFakeDefault());
    faRun([], runner );
    expect( runner.vsCall ).toEqual([ sCommandBuild, "root", "web" ]);
  });

  // @proves s-qpkoc3@3bd175b
  /* {#t-j7oxc1} */ test( "each suite keeps its own files, roots, transforms and setup "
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

// @proves s-aw1u7o@cc445d2
/* {#t-8u9o1m} */ test( "no other command runs the coverage map", () => {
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

// @proves s-5d2c66@28ad04e
/* {#t-ucyuaj} */ test( "a source file changed since the measurement is named stale in every "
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

// @proves s-5d2c66@28ad04e
/* {#t-xljzd5} */ test( "a test file changed since the measurement marks its execution evidence stale", () => {
  expect( faMeasure().z ).toBe( 0 );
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

// @proves s-g4fddq@4dae6be
/* {#t-mh20p2} */ test( "the report exits 0 whatever its lists hold", () => {
  fWrite( "spec-coverage-review.md", "* src/alpha.js:1-1 0000000 "
    + "missing-test — stale\n* src/x.js:1-2 bad\n" );
  faMeasure();
  const aOut = faRun([ "--report" ]);
  expect( aOut.z ).toBe( 0 );
  expect( fvsSection( aOut.sOut, "(a)" ).length ).toBeGreaterThan( 0 );
  expect( fvsSection( aOut.sOut, "(b)" ).length ).toBeGreaterThan( 0 );
  expect( fvsSection( aOut.sOut, "(c)" ).length ).toBe( 2 );
});

// @proves s-bbd75g@9d2bf8c
/* {#t-983hw4} */ test( "queries and --report run no suite and read only the last "
  + "measurement", () => {
  faMeasure();
  [[ "--report" ], [ "--sid", "s-aaaaa1" ], [ "--file", "src/alpha.js" ]]
    .forEach(( vsArg ) => expect( faRun( vsArg, new ThrowingRunner()).z )
      .toBe( 0 ));
});

// @proves s-gcvkc4@7dd2be9
/* {#t-5axkux} */ test( "a missing review file holds no entries and the report says it is "
  + "absent", () => {
  const aOut = faMeasure();
  expect( fvsSection( aOut.sOut, "(c)" )).toEqual([
    "  spec-coverage-review.md is absent"
  ]);
  expect( fvsGroup( aOut.sOut, "unclassified" ).length ).toBeGreaterThan( 0 );
});

// @proves s-kmdwax@72be12e
/* {#t-zjjmpy} */ test( "--file outside the source in scope is named on stderr", () => {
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

// @proves s-m3tqg6@8e17ef1
/* {#t-pqqayb} */ test( "a transformed file's lines are reported in its own numbering", () => {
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
