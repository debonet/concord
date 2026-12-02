"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fsHashForText, fsNormal } = require( "./spec-map.js" );
const {
  sEnvRun,
  sFileSummary,
  nUnitFile,
  fnCompareUnmeasured,
  fsPosix,
  fsSha1,
  fbPathInScope,
  fvaPosStmtForSource,
  fsPathRecord,
  SourceIndex,
  fxJsonRead
} = require( "./spec-coverage-collect.js" );
const { sEnvEnvironment } = require( "./spec-coverage-window.js" );
const { ChildCoverage } = require( "./spec-coverage-v8.js" );
const { ConfigReader } = require( "./concord-config.js" );
const fCreateBash = require( "./languages/bash.js" );

const sDirOutRel = path.join( "tmp", "spec-coverage" );
const sFileMeasurement = "measurement.json";
const sTokenRootDir = "<rootDir>";
const aTransformDefault = { "\\.[jt]sx?$": "babel-jest" };
const sReUntransformed = "^.+$";
const msTimeoutJest = 5000;
const cSlowdown = 6;

const fvsUntracedBashCommand = ( sTrace ) => sTrace.split( "\n" )
  .map(( sLine ) => sLine.match( /__CONCORD_COV__.*?__ (.*)$/ )?.[ 1 ])
  .filter(( sCommand ) => sCommand !== undefined )
  .filter(( sCommand ) => (
    /(?:^|\s)env\s+(?:-i|--ignore-environment)(?:\s|$)/.test( sCommand )
      && /\b(?:bash|sh)\b/.test( sCommand )
    || /(?:^|\s)env\s+.*(?:-u\s+BASH_ENV|--unset=BASH_ENV)/.test( sCommand )
      && /\b(?:bash|sh)\b/.test( sCommand )
  ));

const fvaSuiteForCoverage = ( aCoverage ) => aCoverage.vaRun.map((
  aRun
) => ({
  sSuite: aRun.sName,
  sDirRel: aRun.sDirRun,
  sRunner: aRun.sRunner || "jest"
}));

const fsDirOut = ( sDirRoot ) => path.join( sDirRoot, sDirOutRel );

const fsPathMeasurement = ( sDirRoot ) => path.join(
  fsDirOut( sDirRoot ), sFileMeasurement
);

const fsHashForRegion = ( vsLine, nFirst, nLast ) => fsHashForText(
  fsNormal( vsLine.slice( nFirst - 1, nLast ).join( "\n" ))
);


const fxRootDirExpanded = ( x, sDirSuite ) => {
  if( typeof x === "string" ){
    return x.split( sTokenRootDir ).join( sDirSuite );
  }
  if( Array.isArray( x )){
    return x.map(( xItem ) => fxRootDirExpanded( xItem, sDirSuite ));
  }
  if( x === null || typeof x !== "object" ){ return x;}
  return Object.fromEntries( Object.entries( x ).map(( tEntry ) => [
    fxRootDirExpanded( tEntry[ 0 ], sDirSuite ),
    fxRootDirExpanded( tEntry[ 1 ], sDirSuite )
  ]));
};

// @implements s-1lktaq@64cbd78
// @tested-by #t-5eix25
const fsEnvironmentResolved = ( sEnvConfig, sDirSuite ) => {
  const sEnv = sEnvConfig === undefined ? "node" : sEnvConfig;
  if( path.isAbsolute( sEnv )){ return sEnv;}
  const vsName = [ "jest-environment-" + sEnv, sEnv ];
  for( const sName of vsName ){
    try{ return require.resolve( sName, { paths: [ sDirSuite ]});}
    catch( xErr ){ continue;}
  }
  return sEnv;
};

const fsPathModuleResolved = ( sName, sDirSuite ) => {
  if( path.isAbsolute( sName )){ return sName;}
  try{ return require.resolve( sName, { paths: [ sDirSuite ]});}
  catch( xErr ){ return path.resolve( sDirSuite, sName );}
};

const faTransformGuarded = ( aTransform, sDirSuite, sPathTransform ) => ({
  ...Object.fromEntries(
    Object.entries( aTransform || aTransformDefault ).map(([ sRe, x ]) => {
      const [ sName, xConfigInner ] = Array.isArray( x ) ? x : [ x, {}];
      return [ sRe, [ sPathTransform, {
        sPathInner: fsPathModuleResolved( sName, sDirSuite ),
        xConfigInner: xConfigInner || {}
      }]];
    })
  ),
  [ sReUntransformed ]: [ sPathTransform, {
    sPathInner: null, xConfigInner: {}
  }]
});

// @implements s-qpkoc3@3bd175b
// @implements s-xoq4ak@39497ea
// @implements s-dokd3g@edd7c92
// @tested-by #t-j7oxc1
// @tested-by #t-rcis2u
// @tested-by #t-o8ppot
const faConfigForSuite = ({
  aConfig,
  sDirSuite,
  sDirRoot,
  sDirRun,
  sSuite,
  sPathSetup,
  sPathReporter,
  sPathTransform,
  sPathEnvironment
}) => {
  const aExpanded = fxRootDirExpanded( aConfig, sDirSuite );
  return {
    ...aExpanded,
    rootDir: sDirRoot,
    transform: faTransformGuarded(
      aExpanded.transform, sDirSuite, sPathTransform
    ),
    testTimeout: ( aExpanded.testTimeout || msTimeoutJest ) * cSlowdown,
    roots: aExpanded.roots || [ sDirSuite ],
    testEnvironment: sPathEnvironment,
    setupFilesAfterEnv: ( aExpanded.setupFilesAfterEnv || [])
      .concat( sPathSetup ),
    collectCoverage: true,
    coverageProvider: "babel",
    coverageReporters: [ "text-summary" ],
    coverageDirectory: path.join( sDirRun, "coverage" ),
    reporters: ( aExpanded.reporters || []).concat([
      [ sPathReporter, { sDirRun, sDirRoot, sSuite }]
    ])
  };
};

// @implements s-qqyciz@cfdb477
// @tested-by #t-l4pi5d
const fvnLineExecutable = ( sText, sPath ) => fCreateBash.fbCanReadPath(
  sPath, sText
)
  ? fCreateBash.fvnExecutableLineBash( sText )
  : Array.from( new Set(
    fvaPosStmtForSource( sText, sPath ).map(( aPos ) => aPos.line )
  )).sort(( nA, nB ) => nA - nB );

// @implements s-ii54an@ee79563
// @tested-by #t-un3j77
// @tested-by #t-jvpl25
const fvsPathSourceInScope = ( sDirRoot, vsDirSource ) => {
  const configReader = new ConfigReader( sDirRoot );
  return Array.from( new Set( vsDirSource
    .flatMap(( sDir ) => configReader.fvsDirExpanded( sDir, []))
    .filter(( sDir ) => fs.existsSync( path.join( sDirRoot, sDir )))
    .flatMap(( sDir ) => (
      fs.readdirSync( path.join( sDirRoot, sDir ), { recursive: true })
        .map(( sPathRel ) => fsPosix( path.join( sDir, sPathRel )))
    ))
    .filter(( sPath ) => fbPathInScope( sPath, vsDirSource, sDirRoot ))
    .filter(( sPath ) => fs.statSync( path.join( sDirRoot, sPath )).isFile())
  )).sort();
};

const ftUnitsForRecords = ( vaRecord ) => {
  const vaUnit = [];
  const vvnUnitGlobal = vaRecord.map(( aRecord ) => {
    const nFile = vaUnit.length;
    vaUnit.push({
      sSuite: aRecord.sSuite,
      sPathTest: aRecord.sPathTest,
      sName: null,
      vnLineFrame: []
    });
    const anUnitForCallsite = new Map();
    const vnTestUnit = [];
    aRecord.vaTest.forEach(( aTest ) => {
      const bHasCallsite = Number.isInteger( aTest.nSourceLine )
        && Number.isInteger( aTest.nSourceColumn );
      const sCallsite = bHasCallsite
        ? aTest.nSourceLine + ":" + aTest.nSourceColumn
        : null;
      const nExisting = sCallsite === null
        ? undefined
        : anUnitForCallsite.get( sCallsite );
      if( nExisting !== undefined ){
        vnTestUnit.push( nExisting );
      }
      else{
        const nUnit = vaUnit.length;
        vaUnit.push({ sSuite: aRecord.sSuite, sPathTest: aRecord.sPathTest,
          ...aTest });
        vnTestUnit.push( nUnit );
        if( sCallsite !== null ){
          anUnitForCallsite.set( sCallsite, nUnit );
        }
      }
    });
    return [ nFile, vnTestUnit ];
  });
  return [ vaUnit, vvnUnitGlobal ];
};

// @implements s-l38b55@a9d4313
// @tested-by #t-l5xwgs
const faasnUnitForLine = ( vaRecord, vvnUnitGlobal ) => {
  const aasnForPath = new Map();
  vaRecord.forEach(( aRecord, nRecord ) => {
    const [ nFile, vnTestUnit ] = vvnUnitGlobal[ nRecord ];
    Object.entries( aRecord.aFile ).forEach(([ sPath, aFile ]) => {
      const aasn = aasnForPath.get( sPath ) || new Map();
      aFile.vnLine.forEach(( nLine ) => {
        if( !aasn.has( nLine )){ aasn.set( nLine, new Set());}
      });
      Object.entries( aFile.avnUnitForLine ).forEach(([ sLine, vnUnit ]) => {
        const asn = aasn.get( Number( sLine )) || new Set();
        vnUnit.forEach(( nUnit ) => (
          asn.add( nUnit === nUnitFile
            ? nFile
            : ( vnTestUnit[ nUnit ] ?? nFile + 1 + nUnit )
          )
        ));
        aasn.set( Number( sLine ), asn );
      });
      aasnForPath.set( sPath, aasn );
  });});
  return aasnForPath;
};

// @implements s-t0k0n2@4174e13
// @tested-by #t-l5xwgs
const fvaUnmeasuredForRecords = ( vaRecord, vvnUnitGlobal ) => {
  const aaEntryForKey = new Map();
  vaRecord.forEach(( aRecord, nRecord ) => {
    const [ nFile, vnTestUnit ] = vvnUnitGlobal[ nRecord ];
    ( aRecord.vaUnmeasured || []).forEach(( aEntry ) => {
      const sKey = aEntry.sKind + "\0" + aEntry.sText;
      const aGlobal = aaEntryForKey.get( sKey )
        || { sKind: aEntry.sKind, sText: aEntry.sText, asnUnit: new Set() };
      aEntry.vnUnit.forEach(( nUnit ) => aGlobal.asnUnit.add(
        nUnit === nUnitFile
          ? nFile
          : ( vnTestUnit[ nUnit ] ?? nFile + 1 + nUnit )
      ));
      aaEntryForKey.set( sKey, aGlobal );
  });});
  return Array.from( aaEntryForKey.values())
    .map(( aGlobal ) => ({
      sKind: aGlobal.sKind,
      sText: aGlobal.sText,
      vnUnit: Array.from( aGlobal.asnUnit ).sort(( nA, nB ) => nA - nB )
    }))
    .sort( fnCompareUnmeasured );
};

const fsKeyForUnits = ( vnUnit ) => vnUnit.join( "," );

// @implements s-e31j3s@8308811
// @tested-by #t-mxggnu
// @tested-by #t-rn1tjl
// @tested-by #t-lj2q22
const fvaRegionForFile = ( sPath, sText, aasnUnit ) => {
  const vsLine = sText.split( "\n" );
  const vnLine = Array.from( aasnUnit.keys())
    .filter(( nLine ) => nLine >= 1 && nLine <= vsLine.length )
    .sort(( nA, nB ) => nA - nB );
  const vaRegion = [];
  vnLine.forEach(( nLine ) => {
    const vnUnit = Array.from( aasnUnit.get( nLine ))
      .sort(( nA, nB ) => nA - nB );
    const aLast = vaRegion[ vaRegion.length - 1 ];
    if( aLast !== undefined
      && fsKeyForUnits( aLast.vnUnit ) === fsKeyForUnits( vnUnit )
    ){
      aLast.nLast = nLine;
    }
    else{ vaRegion.push({ sPath, nFirst: nLine, nLast: nLine, vnUnit });}
  });
  return vaRegion.map(( aRegion ) => ({
    ...aRegion,
    sHash: fsHashForRegion( vsLine, aRegion.nFirst, aRegion.nLast )
  }));
};

// @implements s-itmj4d@3ddad3d
// @implements s-ii54an@ee79563
// @tested-by #t-trs1jw
// @tested-by #t-un3j77
// @tested-by #t-jvpl25
const faMeasurementForRecords = ({
  vaRecord, avsTextForPath, avsTextForTestFile, aSuite, aGit, sTime
}) => {
  const vaRecordSorted = vaRecord.slice().sort(( aA, aB ) => (
    aA.sSuite.localeCompare( aB.sSuite )
    || aA.sPathTest.localeCompare( aB.sPathTest )
  ));
  const [ vaUnit, vvnUnitGlobal ] = ftUnitsForRecords( vaRecordSorted );
  const aasnForPath = faasnUnitForLine( vaRecordSorted, vvnUnitGlobal );
  const aFile = {};
  const vaRegion = [];
  Array.from( avsTextForPath.keys()).sort().forEach(( sPath ) => {
    const sText = avsTextForPath.get( sPath );
    const aasnUnit = aasnForPath.get( sPath ) || new Map();
    fvnLineExecutable( sText, sPath ).forEach(( nLine ) => {
      if( !aasnUnit.has( nLine )){ aasnUnit.set( nLine, new Set());}
    });
    aFile[ sPath ] = { sHash: fsSha1( sText ), sText };
    vaRegion.push( ...fvaRegionForFile( sPath, sText, aasnUnit ));
  });
  // @implements s-2bk6kc@1ecd41f
  // @tested-by #t-0azpqq
  const aTestFile = avsTextForTestFile === undefined
    ? undefined
    : Object.fromEntries( Array.from( avsTextForTestFile.entries())
      .sort(([ sA ], [ sB ]) => sA.localeCompare( sB ))
      .map(([ sPath, sText ]) => [ sPath, { sHash: fsSha1( sText )} ]));
  // @implements s-itmj4d@3ddad3d
  return {
    sGranularity: vaRecord.some(( aRecord ) => aRecord.bWindow )
      ? "test"
      : "file",
    sRevision: aGit.sRevision,
    bDirty: aGit.bDirty,
    sTime,
    aSuite,
    vaUnit,
    aFile,
    ...( aTestFile === undefined ? {} : { aTestFile }),
    vaRegion,
    vaUnmeasured: fvaUnmeasuredForRecords( vaRecordSorted, vvnUnitGlobal )
  };
};

class SuiteRunner {
  constructor( sDirRoot, fWriteErr, fxSpawnSync = spawnSync ){
    this.sDirRoot = sDirRoot;
    this.fWriteErr = fWriteErr;
    this.fxSpawnSync = fxSpawnSync;
  }

  fbCommand( sCommand ){
    const aResult = spawnSync( sCommand, {
      cwd: this.sDirRoot, shell: true, stdio: [ "ignore", 2, 2 ]
    });
    return aResult.status === 0;
  }

  // @implements s-qxdm0w@b37b412
  // @tested-by #t-oqkmuu
  faConfigRead( sDirSuite ){
    const sPathConfig = path.join( sDirSuite, "jest.config.js" );
    if( fs.existsSync( sPathConfig )){ return require( sPathConfig );}
    const aPackage = JSON.parse(
      fs.readFileSync( path.join( sDirSuite, "package.json" ), "utf8" )
    );
    return aPackage.jest || {};
  }

  // @implements s-mrpnyc@03b594d
  // @tested-by #t-0azpqq
  faRunSuite( aSuite, sDirRun ){
    if( aSuite.sRunner === "bash" ){
      return this.faRunBash( aSuite, sDirRun );
    }
    const sDirSuite = path.join( this.sDirRoot, aSuite.sDirRel );
    const sPathConfig = path.join( sDirRun, "jest.config.json" );
    const aConfig = this.faConfigRead( sDirSuite );
    fs.writeFileSync( sPathConfig, JSON.stringify( faConfigForSuite({
      aConfig,
      sDirSuite,
      sDirRoot: this.sDirRoot,
      sDirRun,
      sSuite: aSuite.sSuite,
      sPathSetup: path.join( __dirname, "spec-coverage-setup.js" ),
      sPathReporter: path.join( __dirname, "spec-coverage-reporter.js" ),
      sPathTransform: path.join( __dirname, "spec-coverage-transform.js" ),
      sPathEnvironment: path.join( __dirname, "spec-coverage-environment.js" )
    }), null, 2 ));
    const aResult = spawnSync(
      process.execPath,
      [
        require.resolve( "jest/bin/jest", { paths: [ sDirSuite ]}),
        "--config", sPathConfig
      ],
      {
        cwd: sDirSuite,
        stdio: [ "ignore", "pipe", "pipe" ],
        env: {
          ...process.env,
          [ sEnvRun ]: sDirRun,
          [ sEnvEnvironment ]: fsEnvironmentResolved(
            fxRootDirExpanded( aConfig, sDirSuite ).testEnvironment, sDirSuite
          )
        }
      }
    );
    const aSummary = fxJsonRead( path.join( sDirRun, sFileSummary ));
    if(
      aResult.status !== 0 || aSummary?.cSuiteRuntimeError > 0
    ){
      this.fWriteErr( String( aResult.stderr || aResult.stdout || "" ));
    }
    return {
      xStatus: aResult.status,
      aSummary
    };
  }

// @implements s-tn2pd8@020e25c
// @implements s-1cabsl@c392ae5
// @implements s-ghfwp5@412ccc7
// @tested-by #t-l4pi5d
// @tested-by #t-7ne5ex
// @tested-by #t-t1q9sg
  faRunBash( aSuite, sDirRun ){
    const sDirSuite = path.resolve( this.sDirRoot, aSuite.sDirRel );
    const vsPathTest = fs.existsSync( sDirSuite )
      && fs.statSync( sDirSuite ).isDirectory()
      ? fs.readdirSync( sDirSuite, { recursive: true })
        .map(( sPath ) => path.join( sDirSuite, sPath ))
        .filter(( sPath ) => fs.statSync( sPath ).isFile())
        .filter(( sPath ) => fCreateBash.fbIsTestPath( sPath ))
        .sort()
      : [];
    let cPassed = 0;
    let cFailed = 0;
    let cSuiteRuntimeError = 0;
    const vsPathSuiteError = [];
    const aConfig = new ConfigReader( this.sDirRoot ).faConfig();
    const vsDirSource = aConfig.aConfig.aCoverage.vsDirSource;
    const sPathBashEnv = path.join( sDirRun, "coverage-bash-env.sh" );
    fs.writeFileSync( sPathBashEnv, "set -x\n" );
    vsPathTest.forEach(( sPathTest ) => {
      const sShellOpts = Array.from( new Set(
        ( process.env.SHELLOPTS || "" ).split( ":" ).concat( "xtrace" )
      )).filter( Boolean ).join( ":" );
      const aEnv = {
        ...process.env,
        PS4: "__CONCORD_COV__${BASH_SOURCE[0]}:${LINENO}__ ",
        BASH_ENV: sPathBashEnv,
        SHELLOPTS: sShellOpts
      };
      delete aEnv.BASH_XTRACEFD;
      const aResult = this.fxSpawnSync( "bash", [ "-x", sPathTest ], {
        cwd: sDirSuite,
        stdio: [ "ignore", "pipe", "pipe" ],
        env: aEnv,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024
      });
      const sTrace = ( aResult.stderr || "" ) + ( aResult.stdout || "" );
      const aaLineForPath = fCreateBash.fvaTraceBash( sTrace, sDirSuite );
      const aFile = {};
      aaLineForPath.forEach(( vnLine, sPath ) => {
        const sPathRel = fsPosix( path.relative( this.sDirRoot, sPath ));
        if( fbPathInScope( sPathRel, vsDirSource, this.sDirRoot )){
          const vnSorted = Array.from( vnLine ).sort(( nA, nB ) => nA - nB );
          aFile[ sPathRel ] = {
            vnLine: vnSorted,
            avnUnitForLine: Object.fromEntries(
              vnSorted.map(( nLine ) => [ nLine, [ -1 ]])
            )
          };
        }
      });
      const aRecord = {
        sSuite: aSuite.sSuite,
        sPathTest: fsPosix( path.relative( this.sDirRoot, sPathTest )),
        bWindow: false,
        vaTest: [],
        aFile,
        vaUnmeasured: fvsUntracedBashCommand( sTrace ).map(( sCommand ) => ({
          sKind: "bash",
          sText: sCommand,
          vnUnit: [ -1 ]
        }))
      };
      fs.writeFileSync(
        fsPathRecord( sDirRun, sPathTest ), JSON.stringify( aRecord )
      );
      if( aResult.status === 0 ){ cPassed++;}
      else{
        cFailed++;
        if( aResult.error !== undefined || aResult.status === null ){
          cSuiteRuntimeError++;
          vsPathSuiteError.push( sPathTest );
        }
      }
    });
    if( vsPathTest.length === 0 ){
      cSuiteRuntimeError = 1;
      vsPathSuiteError.push( sDirSuite );
    }
    const aSummary = {
      cPassed,
      cFailed,
      cSkipped: 0,
      cSuiteRuntimeError,
      bInterrupted: false,
      vsPathSuiteError
    };
    fs.writeFileSync(
      path.join( sDirRun, sFileSummary ), JSON.stringify( aSummary )
    );
    return { xStatus: 0, aSummary };
  }

  // @implements s-itmj4d@3ddad3d
  // @tested-by #t-fcrto6
  // @tested-by #t-dzycwa
  ftGit(){
    const fsGit = ( vsArg ) => this.fxSpawnSync( "git", vsArg, {
      cwd: this.sDirRoot, encoding: "utf8"
    }).stdout || "";
    return {
      sRevision: fsGit([ "rev-parse", "HEAD" ]).trim(),
      bDirty: fsGit([ "status", "--porcelain" ]).trim() !== ""
    };
  }
}

// @implements s-9prjr2@7f0aa6a
// @implements s-vhve0l@af4d898
// @tested-by #t-0pqnb8
// @tested-by #t-mrxh2o
// @tested-by #t-y7bor2
// @tested-by #t-05gfpw
const fsWhyIncomplete = ( aRun ) => {
  const aSummary = aRun.aSummary;
  if( aSummary === null ){ return "jest exited " + aRun.xStatus;}
  if( aSummary.bInterrupted ){ return "the run was interrupted";}
  if( aSummary.cSuiteRuntimeError > 0 ){
    return aSummary.cSuiteRuntimeError + " test file(s) failed with no failing "
      + "test: " + aSummary.vsPathSuiteError.map(( sPath, n ) => (
        aSummary.vsSuiteError?.[ n ]
          ? sPath + " (" + aSummary.vsSuiteError[ n ].split( /\r?\n/ )
            .slice( 0, 3 ).join( " | " )
            + ")"
          : sPath
      )).join( ", " );
  }
  if( aSummary.cFailed > 0 ){
    return aSummary.cPassed + " passed, " + aSummary.cFailed + " failed, "
      + aSummary.cSkipped + " skipped";
  }
  return null;
};

const fvaRecordForRun = ( sDirRun, sDirRoot ) => {
  const children = new ChildCoverage( sDirRoot, sDirRun, new SourceIndex());
  return fs.readdirSync( sDirRun )
    .filter(( sName ) => sName.startsWith( "rec-" ))
    .sort()
    .map(( sName ) => children.faRecordMerged(
      fxJsonRead( path.join( sDirRun, sName ))
    ));
};

const favsTextInScope = ( sDirRoot, vsDirSource ) => new Map(
  fvsPathSourceInScope( sDirRoot, vsDirSource ).map(( sPath ) => [
    sPath, fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
  ])
);

const fsCommandFailed = ( runner, vsCommand ) => vsCommand.find((
  sCommand
) => !runner.fbCommand( sCommand ));

const fsDirRunForSuite = ( sDirRoot, aSuite ) => path.join(
  fsDirOut( sDirRoot ), "run", aSuite.sSuite
);

// @implements s-dokd3g@edd7c92
// @implements s-sb9jpz@01202c6
// @tested-by #t-rcis2u
// @tested-by #t-vmu01k
// @tested-by #t-0t386k
const fzMeasure = ({
  sDirRoot, aConfig: aConfigGiven, aCoverage, runner, fWriteErr, fsTime
}) => {
  fs.rmSync( path.join( fsDirOut( sDirRoot ), "run" ), {
    recursive: true, force: true
  });
  const sCommandFailed = fsCommandFailed( runner, aCoverage.vsCommandBefore );
  if( sCommandFailed !== undefined ){
    fWriteErr( "spec-coverage: the command " + sCommandFailed + " failed; "
      + "the previous measurement is kept\n" );
    return 1;
  }
  const aSuite = {};
  const vaRecord = [];
  for( const aSuiteDef of fvaSuiteForCoverage( aCoverage )){
    const sDirRun = fsDirRunForSuite( sDirRoot, aSuiteDef );
    fs.mkdirSync( sDirRun, { recursive: true });
    const aRun = runner.faRunSuite( aSuiteDef, sDirRun );
    const sWhy = fsWhyIncomplete( aRun );
    if( sWhy !== null ){
      fWriteErr( "spec-coverage: the " + aSuiteDef.sSuite + " suite did not "
        + "run to completion (" + sWhy + "); the previous measurement is "
        + "kept\n" );
      return 1;
    }
    aSuite[ aSuiteDef.sSuite ] = {
      cPassed: aRun.aSummary.cPassed,
      cFailed: aRun.aSummary.cFailed,
      cSkipped: aRun.aSummary.cSkipped
    };
    vaRecord.push( ...fvaRecordForRun( sDirRun, sDirRoot ).map(( aRecord ) => ({
      ...aRecord,
      sSuite: aRecord.sSuite ?? aSuiteDef.sSuite
    })));
  }
  const aMeasurement = faMeasurementForRecords({
    vaRecord,
    avsTextForPath: favsTextInScope( sDirRoot, aCoverage.vsDirSource ),
    avsTextForTestFile: new Map( Array.from( new Set(
      vaRecord.map(( aRecord ) => aRecord.sPathTest )
    )).sort().map(( sPath ) => [
      sPath,
      fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
    ])),
    aSuite,
    aGit: runner.ftGit(),
    sTime: fsTime()
  });
  const aConfig = aConfigGiven || new ConfigReader( sDirRoot ).faConfig().aConfig;
  const { LinkReader, faMapJoined } = require( "./spec-coverage-map.js" );
  const aMap = faMapJoined({
    sDirRoot,
    aMeasurement,
    aLinks: new LinkReader( sDirRoot, aConfig ).faLinks()
  });
  const aProblem = ( aMap.vaAttributionProblem || [])[ 0 ];
  if( aProblem !== undefined ){
    const sWhy = aProblem.sReason === "global-delta-without-callsite"
      ? "source coverage changed without hits attributable to its exact test "
        + "callsite"
      : "the invocation could not be mapped to exactly one source test unit";
    fWriteErr( "spec-coverage: the " + aProblem.sSuite + " suite did not run "
      + "to completion (test invocation " + aProblem.sName + " in "
      + aProblem.sPathTest + ": " + sWhy + "); the previous measurement is "
      + "kept\n" );
    return 1;
  }
  const sPath = fsPathMeasurement( sDirRoot );
  fs.writeFileSync( sPath + ".next", JSON.stringify( aMeasurement ));
  fs.renameSync( sPath + ".next", sPath );
  return 0;
};

module.exports = {
  fsEnvironmentResolved,
  fsPathModuleResolved,
  fvaSuiteForCoverage,
  fsDirOut,
  fsPathMeasurement,
  fsHashForRegion,
  faConfigForSuite,
  fvnLineExecutable,
  fvsUntracedBashCommand,
  fvsPathSourceInScope,
  faMeasurementForRecords,
  fvaRecordForRun,
  SuiteRunner,
  fzMeasure
};
