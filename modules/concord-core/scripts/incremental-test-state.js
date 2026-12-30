"use strict";

// @implements s-2a5v8m
// @implements s-gt5n9r
// @implements s-hu6p0s
// @implements s-iv7q1t
// @implements s-jw8r2u
// @implements s-kx9s3v
// @implements s-ly0t4w
// @implements s-mz1u5x
// @implements s-na2v6y
// @implements s-pc4x8a
// @implements s-bnd061
// @implements s-bnd060
// @implements s-hp5k2d
// @implements s-n7q3w1
// @implements s-5x8v2n
// @implements s-v7k3p9
// @implements s-qd5y9b
// @implements s-ia6zkj
// @implements s-tg8b3e
// @implements s-uh9c4f
// @implements s-vi0d5g
// @implements s-wj1e6h
// @implements s-xk2f7i
// @implements s-yl3g8j
// @implements s-zm4h9k
// @implements s-e4v7qa
// @implements s-j6m5pc
// @implements s-h5k9dz
// @implements s-pyrun5
// @implements s-uejiax
// @implements s-wcxhet
// @implements s-ezs63s
// @implements s-lt93z1
// @implements s-izfdav
// @implements s-nouup0
// @implements s-kgegmr
// @implements s-84z9sn
// @implements s-xx26e1
// @implements s-z1eas9
// @implements s-k1odke
// @implements s-9dmi11
// @implements s-6r8ui9
// @implements s-6ypess
// @implements s-mmmu70
// @implements s-zeehq9
// @tested-by #ut-r3q5n9
// @tested-by #ut-q7d2m6
// @tested-by #ut-88kj43
// @tested-by #ut-k2v5d8
// @tested-by #ut-5xxk4p
// @tested-by #ut-r3q5n9
// @tested-by #ut-q7d2m6
// @tested-by #ut-m9n6q4
// @tested-by #ut-v5d9k1
// @tested-by #ut-pycfg1
// @tested-by #ut-k2v5d8
// @tested-by #ut-j1k85o
// @tested-by #ut-q5t20i
// @tested-by #ut-7nd4pk
// @tested-by #ut-v5d9k1
// @tested-by #ut-c7p4j8
// @tested-by #ut-5ee9xs
// @tested-by #ut-88kj43
// #im-7c31e1ac

const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faDependenciesForPath } = require(
  "../../language-readers/scripts/languages/index"
);
const { faReadActiveModuleMap } = require( "./module-validation.js" );
const { fClearParseCache } = require( "../../project-index/scripts/parse-cache.js" );
const { fbMeasurementVersionSupported } = require(
  "./spec-coverage-measurement-schema.js"
);

const sIncrementalFile = path.join(
  "tmp", "spec-coverage", "incremental", "completed.json"
);
const fsDigest = ( x ) => crypto.createHash( "sha256" )
  .update( Buffer.isBuffer( x ) || x instanceof Uint8Array
    ? x : typeof x === "string" ? x : JSON.stringify( x )).digest( "hex" );
const fsConfigInput = ( sPath, sText ) => {
  const sName = path.basename( sPath );
  if( ![ "package.json", "package-lock.json", "npm-shrinkwrap.json" ]
    .includes( sName )){ return sText; }
  try{
    const aPackage = JSON.parse( sText );
    delete aPackage.version;
    if( aPackage.packages?.[ "" ] ){
      delete aPackage.packages[ "" ].version;
    }
    return JSON.stringify( aPackage );
  } catch{ return sText; }
};
const fsPosix = ( s ) => s.split( path.sep ).join( "/" );
const fsPathIncremental = ( sDirRoot ) => path.join( sDirRoot, sIncrementalFile );
const fxSortObject = ( a ) => Object.fromEntries( Object.entries( a )
  .sort(([ sA ], [ sB ]) => sA.localeCompare( sB )));
const faEnvironmentForTests = (
  aEnvironment, vsDeclared = []
) => fxSortObject( Object.fromEntries(
  [ "CI", "HOME", "LANG", "LC_ALL", "NODE_ENV", "PATH", "TZ",
    ...vsDeclared ]
    .filter(( sName, n, vsAll ) => vsAll.indexOf( sName ) === n
      && Object.hasOwn( aEnvironment, sName ))
    .map(( sName ) => [ sName, aEnvironment[ sName ] ])
));

const fvsGit = ( sDirRoot, vsArg ) => {
  const a = spawnSync( "git", vsArg, {
    cwd: sDirRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "ignore" ]
  });
  return a.status === 0 ? a.stdout.split( /\r?\n/u ).filter( Boolean ) : null;
};

const fvsGitChanged = ( sDirRoot, sRevision ) => {
  if( !sRevision ){ return null; }
  const aHead = fvsGit( sDirRoot, [ "rev-parse", "HEAD" ]);
  const aCommitted = fvsGit( sDirRoot, [ "diff", "--name-only", "--no-renames",
    sRevision + "..HEAD" ]);
  const aWorktree = fvsGit( sDirRoot, [ "diff", "--name-only", "--no-renames" ]);
  const aStaged = fvsGit( sDirRoot, [ "diff", "--cached", "--name-only",
    "--no-renames" ]);
  const aUntracked = fvsGit( sDirRoot, [ "ls-files", "--others",
    "--exclude-standard" ]);
  if( !aHead || !aCommitted || !aWorktree || !aStaged || !aUntracked ){
    return null;
  }
  return Array.from( new Set([ ...aCommitted, ...aWorktree, ...aStaged,
    ...aUntracked ])).map( fsPosix ).sort();
};

const fConfigFiles = ( sDirRoot, aConfig, aRunner ) => {
  const vsPath = [ "concord.json", "package.json", "package-lock.json",
    "npm-shrinkwrap.json", "yarn.lock", "pnpm-lock.yaml", ".nvmrc",
    "node_modules/.package-lock.json" ];
  ( aConfig.aCoverage?.vaRun || []).forEach(( aSuite ) => {
    const sDir = aSuite.sDirRun || ".";
    vsPath.push( path.join( sDir, "package.json" ));
    if( aSuite.sRunner === "pytest" ){
      const sSuiteRoot = path.resolve( sDirRoot, sDir );
      const vsConfigName = [ "pyproject.toml", "pytest.ini", "tox.ini", "setup.cfg" ];
      let sDirWalk = sSuiteRoot;
      while( sDirWalk.startsWith( path.resolve( sDirRoot ))){
        vsConfigName.forEach(( sName ) => vsPath.push(
          path.relative( sDirRoot, path.join( sDirWalk, sName ))
        ));
        const sParent = path.dirname( sDirWalk );
        if( sParent === sDirWalk ){ break; }
        sDirWalk = sParent;
      }
      const fWalkConftest = ( sDir ) => {
        let vaEntry = [];
        try{ vaEntry = fs.readdirSync( sDir, { withFileTypes: true }); } catch{}
        vaEntry.forEach(( aEntry ) => {
          const sPath = path.join( sDir, aEntry.name );
          if( aEntry.isFile() && aEntry.name === "conftest.py" ){
            vsPath.push( path.relative( sDirRoot, sPath ));
          } else if( aEntry.isDirectory() && aEntry.name !== "__pycache__"
            && aEntry.name !== ".git" && aEntry.name !== "node_modules" ){
            fWalkConftest( sPath );
          }
        });
      };
      fWalkConftest( sSuiteRoot );
      let sDirParent = path.dirname( sSuiteRoot );
      while( sDirParent.startsWith( path.resolve( sDirRoot ))){
        const sConftest = path.join( sDirParent, "conftest.py" );
        vsPath.push( path.relative( sDirRoot, sConftest ));
        if( sDirParent === path.resolve( sDirRoot )){ break; }
        sDirParent = path.dirname( sDirParent );
      }
      return;
    }
    if( aSuite.sRunner === "bash" ){ return; }
    vsPath.push( path.join( sDir, "jest.config.js" ));
    try{
      const aJest = aRunner.faConfigRead
        ? aRunner.faConfigRead( path.resolve( sDirRoot, sDir ))
        : JSON.parse( fs.readFileSync(
          path.join( sDirRoot, sDir, "package.json" ), "utf8"
        )).jest || {};
      [ ...( aJest.setupFiles || []), ...( aJest.setupFilesAfterEnv || []) ]
        .forEach(( s ) => {
          if( typeof s !== "string" ){ return; }
          const sExpanded = s.replaceAll( "<rootDir>", path.resolve( sDirRoot, sDir ));
          vsPath.push( path.relative( sDirRoot,
            path.resolve( sDirRoot, sDir, sExpanded )));
        });
    } catch{}
  });
  vsPath.push( ".concord/module-map.json" );
  return Array.from( new Set( vsPath.map( fsPosix ))).filter(( sPath ) => {
    try{ return fs.statSync( path.join( sDirRoot, sPath )).isFile(); }
    catch{ return false; }
  }).sort();
};

const faFilesForSnapshot = ( sDirRoot, reader, aCoverage, aRunner ) => {
  const maFile = new Map();
  const asStale = new Set();
  const fAdd = ( vaFile, sKind ) => ( vaFile || []).forEach(( aFile ) => {
    const sPath = fsPosix( aFile.sPath );
    const sText = aFile.sText;
    let sBytes = null;
    try{ sBytes = fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" ); }
    catch{ asStale.add( sPath ); }
    const sParsedInput = aFile.bSide ? aFile.sTextTarget : sText;
    if( sBytes === null || sParsedInput !== sBytes ){ asStale.add( sPath ); }
    maFile.set( sPath, { sPath, sKind,
      sHash: fsDigest( aFile.bSide ? [ sBytes, aFile.sTextSidecar ] : sBytes ),
      sText });
    if( aFile.sPathSidecar && aFile.sTextSidecar !== undefined ){
      const sSidecar = fsPosix( aFile.sPathSidecar );
      let sSidecarBytes = null;
      try{ sSidecarBytes = fs.readFileSync(
        path.join( sDirRoot, sSidecar ), "utf8"
      ); } catch{ asStale.add( sSidecar ); }
      if( sSidecarBytes !== aFile.sTextSidecar ){ asStale.add( sSidecar ); }
      maFile.set( sSidecar, { sPath: sSidecar, sKind: "sidecar",
        sHash: fsDigest( sSidecarBytes ), sText: aFile.sTextSidecar });
    }
  });
  fAdd( reader.fvaSpec(), "spec" );
  fAdd( reader.fvaTest(), "test" );
  const aFiles = reader.faFilesRead();
  fAdd( aFiles.vaCiter, "source" );
  fConfigFiles( sDirRoot, reader.aConfig, aRunner ).forEach(( sPath ) => {
    try{
      const sText = fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" );
      maFile.set( sPath, { sPath, sKind: "config",
        sHash: fsDigest( fsConfigInput( sPath, sText )), sText });
    } catch{}
  });
  return { maFile, aFiles, vaStale: Array.from( asStale ).sort() };
};

const fsResolveDependency = ( sPath, sSpecifier, asPath ) => {
  if( !sSpecifier.startsWith( "./" ) && !sSpecifier.startsWith( "../" )
    && !sSpecifier.startsWith( "/" )){ return { sExternal: sSpecifier }; }
  const sTarget = sSpecifier.startsWith( "/" )
    ? path.posix.normalize( sSpecifier.slice( 1 ))
    : path.posix.normalize( path.posix.join( path.posix.dirname( sPath ),
      sSpecifier.split( /[?#]/u, 1 )[ 0 ] ));
  const vsCandidate = [ sTarget, ...[ ".js", ".cjs", ".mjs", ".jsx", ".ts",
    ".tsx", ".json", ".sh", ".bash" ].map(( sExt ) => sTarget + sExt ),
  ...[ "index.js", "index.cjs", "index.mjs", "index.ts", "index.tsx" ]
    .map(( sIndex ) => path.posix.join( sTarget, sIndex )) ]
    .filter(( sCandidate ) => asPath.has( sCandidate ));
  const vsUnique = Array.from( new Set( vsCandidate ));
  return vsUnique.length === 1 ? { sTarget: vsUnique[ 0 ] }
    : { sProblem: vsUnique.length ? "ambiguous local dependency" : "unresolved local dependency" };
};

const faStaticDependencies = ( aFiles ) => {
  const asPath = new Set( aFiles.map(( a ) => fsPosix( a.sPath )));
  const maEdge = new Map();
  const maUnexamined = new Map();
  aFiles.forEach(( aFile ) => {
    const sPath = fsPosix( aFile.sPath );
    const aScan = faDependenciesForPath( aFile.sText, sPath );
    const vsTarget = [];
    const vsUnknown = ( aScan.vaUnexamined || []).map(( a ) => (
      a.sReason || a.sKind || "dependency is not statically known"
    ));
    ( aScan.vaDependency || []).forEach(( aDependency ) => {
      const aResolved = fsResolveDependency( sPath,
        aDependency.sSpecifier || "", asPath );
      if( aResolved.sTarget ){ vsTarget.push( aResolved.sTarget ); }
      else if( aResolved.sProblem ){ vsUnknown.push( aResolved.sProblem ); }
    });
    maEdge.set( sPath, Array.from( new Set( vsTarget )).sort());
    if( vsUnknown.length ){ maUnexamined.set( sPath, vsUnknown ); }
  });
  return { maEdge, maUnexamined };
};

const faReachable = ( sStart, maEdge ) => {
  const asSeen = new Set();
  const vaQueue = [ sStart ];
  while( vaQueue.length ){
    const sPath = vaQueue.shift();
    if( asSeen.has( sPath )){ continue; }
    asSeen.add( sPath );
    ( maEdge.get( sPath ) || []).forEach(( sNext ) => {
      if( !asSeen.has( sNext )){ vaQueue.push( sNext ); }
    });
  }
  return Array.from( asSeen ).sort();
};

const fcTestUnitsForFiles = ( aState, vsPath ) => vsPath.reduce(( cTotal, sPath ) => (
  cTotal + ( aState.aTestUnits?.[ sPath ] || []).length
), 0 );

const faTestUnitsFromModel = ( reader, aModel ) => {
  const maTestUnits = new Map( reader.fvaTest().map(( aTest ) => [
    fsPosix( aTest.sPath ), ( aTest.vaTestIdentity || []).map(( aId ) => ({
      sId: aId.sId || null, sKind: aId.sKind || null
    }))
  ]));
  ( aModel.vaCallTest || []).forEach(( aCall ) => {
    if( !aCall.sUnitId || ![ "unit", "integration" ].includes( aCall.sTestKind )){
      return;
    }
    const sPath = fsPosix( aCall.sPath );
    if( !maTestUnits.has( sPath )){ maTestUnits.set( sPath, [] ); }
    const sPrefix = aCall.sTestKind === "integration" ? "it" : "ut";
    const sId = aCall.sUnitId.replace( /^#?(?:ut|it)-/u, "" );
    const aIdentity = { sId: `${sPrefix}-${sId}`, sKind: aCall.sTestKind };
    const vaIdentity = maTestUnits.get( sPath );
    if( !vaIdentity.some(( a ) => a.sId === aIdentity.sId )){
      vaIdentity.push( aIdentity );
    }
  });
  return Object.fromEntries( Array.from( maTestUnits.entries()).sort(([ a ], [ b ]) => (
    a.localeCompare( b )
  )));
};

const faTestSpecsFromModel = ( aModel ) => {
  const maTest = new Map();
  ( aModel.vaCallTest || []).forEach(( aCall ) => {
    if( !aCall.sUnitId ){ return; }
    const sPath = fsPosix( aCall.sPath );
    const vsSpec = maTest.get( sPath ) || new Set();
    ( aCall.vaStmtLinked || aCall.vaStmt || []).forEach(( aStmt ) => {
      if( aStmt.sId ){ vsSpec.add( aStmt.sId.startsWith( "#" )
        ? aStmt.sId : "#" + aStmt.sId ); }
    });
    maTest.set( sPath, vsSpec );
  });
  return Object.fromEntries( Array.from( maTest.entries()).map(([ sPath, asSpec ]) => (
    [ sPath, Array.from( asSpec ).sort() ]
  )).sort(([ a ], [ b ]) => a.localeCompare( b )));
};

const faTestEvidenceFromModel = ( aModel ) => {
  const maParsed = new Map();
  const maMapping = new Map();
  const vaCodeRef = aModel.vaCodeRef || [];
  ( aModel.vaCallTest || []).forEach(( aCall ) => {
    if( !aCall.sUnitId || !aCall.sTestKind ){ return; }
    const sPath = fsPosix( aCall.sPath );
    const sUnit = aCall.sUnitId.startsWith( "#" )
      ? aCall.sUnitId : "#" + aCall.sUnitId;
    const aParsed = maParsed.get( sPath ) || [];
    aParsed.push({
      sId: sUnit,
      sKind: aCall.sTestKind,
      sName: aCall.sName || "",
      sBody: aCall.sBody || "",
      nFirstLine: aCall.nFirstLine ?? aCall.nLine ?? null,
      nLastLine: aCall.nLastLine ?? aCall.nLine ?? null
    });
    maParsed.set( sPath, aParsed );
    const vaSpec = ( aCall.vaStmtLinked || aCall.vaStmt || [])
      .map(( aStmt ) => aStmt.sId && ( aStmt.sId.startsWith( "#" )
        ? aStmt.sId : "#" + aStmt.sId )).filter( Boolean ).sort();
    const vaTestedBy = vaCodeRef.filter(( aRef ) => (
      aRef.sKind === "tested-by" && aRef.sTarget === sUnit
    )).map(( aRef ) => {
      const vaImplementation = vaCodeRef.filter(( aImpl ) => (
        aImpl.sKind === "implements" && aImpl.sPath === aRef.sPath
        && aImpl.nSourceStartLine <= aRef.nSourceEndLine
        && aRef.nSourceStartLine <= aImpl.nSourceEndLine
      )).map(( aImpl ) => ({
        sImplementationId: aImpl.sImplementationId || null,
        sSpec: aImpl.sTarget || null
      })).sort(( aA, aB ) => JSON.stringify( aA ).localeCompare(
        JSON.stringify( aB )
      ));
      return {
        sPath: aRef.sPath,
        nStartLine: aRef.nSourceStartLine,
        nEndLine: aRef.nSourceEndLine,
        vaImplementation
      };
    }).sort(( aA, aB ) => JSON.stringify( aA ).localeCompare(
      JSON.stringify( aB )
    ));
    const aMapping = maMapping.get( sPath ) || [];
    aMapping.push({ sId: sUnit, vaSpec, vaTestedBy });
    maMapping.set( sPath, aMapping );
  });
  const fSort = ( aA, aB ) => aA.sId.localeCompare( aB.sId );
  return {
    aTestParse: Object.fromEntries( Array.from( maParsed.entries()).map(([ sPath, va ]) => (
      [ sPath, va.sort( fSort ) ]
    )).sort(([ a ], [ b ]) => a.localeCompare( b ))),
    aTestMapping: Object.fromEntries( Array.from( maMapping.entries()).map(([ sPath, va ]) => (
      [ sPath, va.sort( fSort ) ]
    )).sort(([ a ], [ b ]) => a.localeCompare( b )))
  };
};

const faExecutableIdentity = ( sDirRoot, sCommand, sVersionMode = "none" ) => {
  const vsPath = ( process.env.PATH || "" ).split( path.delimiter );
  const vsCandidate = path.isAbsolute( sCommand ) || sCommand.includes( path.sep )
    ? [ path.resolve( sDirRoot, sCommand ) ]
    : vsPath.map(( sDir ) => path.join( sDir, sCommand ));
  const sPath = vsCandidate.find(( sCandidate ) => {
    try{ return fs.statSync( sCandidate ).isFile(); } catch{ return false; }
  });
  if( !sPath ){ return { sCommand, sProblem: "executable not resolved" }; }
  try{
    const sReal = fs.realpathSync( sPath );
    const sHash = fsDigest( fs.readFileSync( sReal ));
    const aVersion = sVersionMode === "none" ? null : spawnSync( sReal,
      sVersionMode === "node" ? [ "--version" ] : [ "--version" ], {
        cwd: sDirRoot, encoding: "utf8", timeout: 3000,
        stdio: [ "ignore", "pipe", "pipe" ]
      });
    const sVersion = aVersion === null ? null
      : [ aVersion.stdout, aVersion.stderr ].filter( Boolean ).join( " " )
        .trim().split( /\r?\n/u )[ 0 ] || null;
    return { sCommand, sPath: sReal, sHash, sVersion };
  } catch( aError ){
    return { sCommand, sProblem: aError.message };
  }
};

const faSuiteInputs = ( sDirRoot, aCoverage ) => Object.fromEntries(
  ( aCoverage.vaRun || []).map(( aRun ) => {
    const sRunner = aRun.sRunner || "jest";
    const sCommand = sRunner === "pytest"
      ? process.env.PYTHON || "python3"
      : sRunner === "bash" ? "bash" : process.execPath;
    const aTool = faExecutableIdentity( sDirRoot, sCommand,
      sRunner === "pytest" || sRunner === "bash" ? "version" : "none" );
    if( sRunner === "jest" && !aTool.sProblem ){
      aTool.sVersion = process.version;
    }
    let sJestPath = null;
    if( sRunner === "jest" ){
      try{
        sJestPath = require.resolve( "jest/package.json", {
          paths: [ path.resolve( sDirRoot, aRun.sDirRun || "." ) ]
        });
      } catch{}
    }
    const vaUnexamined = [];
    if( aTool.sProblem ){ vaUnexamined.push( `${sCommand}: ${aTool.sProblem}` ); }
    if( sRunner === "jest" && !sJestPath ){
      vaUnexamined.push( "Jest package identity could not be resolved" );
    }
    const aJest = sJestPath ? {
      sPath: sJestPath,
      sHash: fsDigest( fs.readFileSync( sJestPath )),
      sVersion: (() => {
        try{ return JSON.parse( fs.readFileSync( sJestPath, "utf8" )).version; }
        catch{ return null; }
      })()
    } : null;
    return [ aRun.sName, {
      sDirectory: fsPosix( aRun.sDirRun || "." ),
      aEnvironment: faEnvironmentForTests( process.env,
        aCoverage.vsEnvironment || [] ),
      sRunner,
      aTool,
      aJest,
      vaUnexamined
    }];
  })
);

const fsRelationsFingerprint = ( aModel ) => fsDigest({
  vaMarker: aModel.vaMarker.map(( a ) => [ a.sId, a.sPath, a.sText,
    a.vaRoot?.map(( b ) => b.sText ) || [] ]),
  vaLinkAny: aModel.vaLinkAny.map(( a ) => [ a.sPath, a.nLine, a.sText ]),
  vaCallTest: aModel.vaCallTest.map(( a ) => [ a.sPath, a.sUnitId,
    a.sTestKind, a.vaStmtLinked?.map(( b ) => b.sId ) || [] ]),
  aModule: aModel.aModule || null,
  vaSideBad: aModel.vaSideBad
});

const faCurrentRunState = ( sDirRoot, aCoverage, aRunner = {}) => {
  const aContext = faContextModel( sDirRoot );
  if( aContext.sProblem ){ return { sProblem: aContext.sProblem }; }
  const { reader, aModel } = aContext;
  const { maFile, aFiles, vaStale } = faFilesForSnapshot(
    sDirRoot, reader, aCoverage, aRunner
  );
  if( vaStale.length && !aRunner.bCacheRebuilt ){
    fClearParseCache( sDirRoot );
    return faCurrentRunState( sDirRoot, aCoverage, {
      ...aRunner, bCacheRebuilt: true
    });
  }
  if( vaStale.length ){
    return { sProblem: "project parse index disagrees with current file content: "
      + vaStale.join( ", " ) };
  }
  const vaConfigFile = Array.from( maFile.values())
    .filter(( aFile ) => aFile.sKind === "config"
      && /\.(?:[cm]?js|tsx?|bash|sh)$/u.test( aFile.sPath ));
  const aDependency = faStaticDependencies(
    aFiles.vaCiter.filter(( a ) => !a.bSide)
      .concat( reader.fvaTest(), vaConfigFile )
  );
  const aModule = faReadActiveModuleMap( sDirRoot );
  if( aModule.sProblem ){ return { sProblem: aModule.sProblem }; }
  const aTestEvidence = faTestEvidenceFromModel( aModel );
  const aEnvironment = faEnvironmentForTests(
    process.env, aCoverage.vsEnvironment || []
  );
  const aSuiteInput = faSuiteInputs( sDirRoot, aCoverage );
  const aContract = {
    sConfig: fsDigest({ aCoverage, vsPathTest: reader.aConfig.vsPathTest || [],
      vsLanguage: reader.aConfig.vsLanguage || [] }),
    sParser: reader.aParseCache?.sFingerprint || null,
    sRelations: fsRelationsFingerprint( aModel ),
    sModuleMap: fsDigest( aModule.aMap ),
    sEnvironment: fsDigest( aEnvironment ),
    aEnvironment,
    aSuiteInput,
    sRuntime: process.version,
    sRunner: aRunner.sFingerprint || null,
    aDependencies: Array.from( aDependency.maEdge.entries()).sort(([ a ], [ b ]) => (
      a.localeCompare( b )
    )),
    aUnexamined: Array.from( aDependency.maUnexamined.entries()).sort(([ a ], [ b ]) => (
      a.localeCompare( b )
    ))
  };
  const maReachable = new Map();
  reader.fvaTest().forEach(( aTest ) => maReachable.set(
    fsPosix( aTest.sPath ), faReachable( fsPosix( aTest.sPath ),
      aDependency.maEdge )
  ));
  const maTagPath = new Map();
  const fAddTagPath = ( sTag, sPath ) => {
    if( !maTagPath.has( sTag )){ maTagPath.set( sTag, new Set()); }
    maTagPath.get( sTag ).add( fsPosix( sPath ));
  };
  ( aModel.vaMarker || []).forEach(( aMarker ) => {
    if( aMarker.sId && aMarker.sPath ){
      fAddTagPath( aMarker.sId.startsWith( "#" ) ? aMarker.sId
        : "#" + aMarker.sId, aMarker.sPath );
    }
  });
  ( aModel.aLines?.vaImplements || []).forEach(( aRef ) => {
    if( aRef.sImplementationId && aRef.sPathCode ){
      fAddTagPath( "#im-" + aRef.sImplementationId, aRef.sPathCode );
    }
  });
  ( aModel.vaCallTest || []).forEach(( aCall ) => {
    if( aCall.sUnitId && aCall.sPath ){
      const sPrefix = aCall.sTestKind === "integration" ? "#it-" : "#ut-";
      fAddTagPath( sPrefix + aCall.sUnitId.replace( /^#?(?:ut|it)-/u, "" ),
        aCall.sPath );
    }
  });
  const sRevision = aRunner.ftGit?.().sRevision || null;
  const vsGitInput = fvsGitChanged( sDirRoot, sRevision ) || [];
  const aGitInput = Object.fromEntries( vsGitInput.map(( sPath ) => {
    try{
      return [ sPath, fsDigest( fs.readFileSync( path.join( sDirRoot, sPath ))) ];
    } catch{ return [ sPath, "<deleted>" ]; }
  }));
  const vsConfigPath = new Set( vaConfigFile.map(( aFile ) => aFile.sPath ));
  const vsConfigDependencyPath = new Set();
  vsConfigPath.forEach(( sPath ) => faReachable( sPath, aDependency.maEdge )
    .forEach(( sNext ) => vsConfigDependencyPath.add( sNext )));
  const vaUnexaminedConfigPath = Array.from( aDependency.maUnexamined.keys())
    .filter(( sPath ) => vsConfigPath.has( sPath )).sort();
  const maCodeText = new Map(( aModel.vaCode || []).map(( a ) => [
    fsPosix( a.sPath ), a.sText || ""
  ]));
  const vaPathSensitiveTestPath = Array.from( new Set(
    ( aModel.vaCallTest || []).filter(( aCall ) => {
      const sPath = fsPosix( aCall.sPath );
      const sTestText = [ aCall.sBody || "", ...( maReachable.get( sPath ) || [])
        .map(( sReach ) => maCodeText.get( sReach ) || "") ].join( "\n" );
      return /\b(?:child_process|spawn(?:Sync)?|exec(?:Sync)?|fork(?:Sync)?|subprocess|Popen|os\.system)\b/u.test( sTestText )
        || /process\.env\s*\[\s*[^\]'"\s][^\]]*\]/u.test( sTestText )
        || /\.(?:sh|bash)$/u.test( sPath );
    }).map(( aCall ) => fsPosix( aCall.sPath ))
  )).sort();
  return {
    sProblem: null,
    sRevision,
    aGitInput,
    aFile: Object.fromEntries( Array.from( maFile.entries()).map(([ sPath, a ]) => (
      [ sPath, { sKind: a.sKind, sHash: a.sHash } ]
    )).sort(([ a ], [ b ]) => a.localeCompare( b ))),
    sContract: fsDigest( aContract ),
    aContract,
    vaUnexaminedTestPath: Array.from( aDependency.maUnexamined.keys())
      .filter(( sPath ) => reader.fvaTest().some(( aTest ) => (
        fsPosix( aTest.sPath ) === sPath
      ))).sort(),
    vaUnexaminedSourcePath: Array.from( aDependency.maUnexamined.keys())
      .filter(( sPath ) => aFiles.vaCiter.some(( aFile ) => (
        fsPosix( aFile.sPath ) === sPath
      ))).sort(),
    vaConfigDependencyPath: Array.from( vsConfigDependencyPath ).sort(),
    vaUnexaminedConfigPath,
    aTestUnits: faTestUnitsFromModel( reader, aModel ),
    aTestSpecs: faTestSpecsFromModel( aModel ),
    aTestParse: aTestEvidence.aTestParse,
    aTestMapping: aTestEvidence.aTestMapping,
    nTestEvidenceSchema: 2,
    vaPathSensitiveTestPath,
    aReachable: Object.fromEntries( maReachable ),
    aTagPath: Object.fromEntries( Array.from( maTagPath.entries()).map(([ sTag, asPath ]) => (
      [ sTag, Array.from( asPath ).sort() ]
    )))
  };
};

const faChangedInputs = ( aPrevious, aCurrent, sDirRoot ) => {
  const maBefore = aPrevious.aState?.aFile || {};
  const maNow = aCurrent.aFile || {};
  const vsChanged = new Set();
  new Set([ ...Object.keys( maBefore ), ...Object.keys( maNow ) ]).forEach(( sPath ) => {
    if( maBefore[ sPath ]?.sHash !== maNow[ sPath ]?.sHash ){
      vsChanged.add( sPath );
    }
  });
  const vsGit = fvsGitChanged( sDirRoot, aPrevious.aState?.sRevision );
  if( vsGit === null ){ return { vsChanged: Array.from( vsChanged ), sProblem: "Git content identities are unavailable" }; }
  // Files outside the runtime input inventory (for example README-only edits)
  // cannot invalidate a test result. New runtime files are present in the
  // current inventory and therefore appear in `asKnown`.
  return { vsChanged: Array.from( vsChanged ).sort(), sProblem: null };
};

const faArgsResolved = ( vsArg, aState, aPrevious, sDirRoot ) => {
  const vaPath = [];
  const vaProblem = [];
  vsArg.forEach(( sArg ) => {
    if( sArg.startsWith( "#" ) || /^#?(?:s|m|g|im|ut|it)-[a-z0-9]+$/u.test( sArg )){
      const sTag = sArg.startsWith( "#" ) ? sArg : "#" + sArg;
      const xPath = aState.aTagPath?.[ sTag ]
        ?? aPrevious.aState?.aTagPath?.[ sTag ];
      const vaTagPath = Array.isArray( xPath ) ? xPath
        : xPath ? [ xPath ] : [];
      if( vaTagPath.length === 0 ){
        vaProblem.push( `unknown tag ${sArg}` );
      } else if( vaTagPath.length !== 1 ){
        vaProblem.push( `ambiguous tag ${sArg} resolves to ${vaTagPath.length} files` );
      } else { vaPath.push( vaTagPath[ 0 ]); }
      return;
    }
    const sPath = sArg.replace( /\\/g, "/" );
    if( path.isAbsolute( sPath ) || sPath === "." || sPath.startsWith( "../" ) ){
      vaProblem.push( `invalid project-relative path ${sArg}` ); return;
    }
    const sAbsolute = path.resolve( sDirRoot, sPath );
    if( sAbsolute !== sDirRoot && !sAbsolute.startsWith( sDirRoot + path.sep )){
      vaProblem.push( `invalid project-relative path ${sArg}` ); return;
    }
    if( fs.existsSync( sAbsolute )){
      const sRootReal = fs.realpathSync( sDirRoot );
      const sPathReal = fs.realpathSync( sAbsolute );
      if( sPathReal !== sRootReal && !sPathReal.startsWith( sRootReal + path.sep )){
        vaProblem.push( `invalid project-relative path ${sArg}` ); return;
      }
    }
    if( !fs.existsSync( sAbsolute ) && !aState.aFile?.[ fsPosix( sPath ) ]
      && !aPrevious.aState?.aFile?.[ fsPosix( sPath ) ] ){
      vaProblem.push( `unknown project path ${sArg}` ); return;
    }
    vaPath.push( fsPosix( sPath ));
  });
  return { vaPath: Array.from( new Set( vaPath )).sort(), vaProblem };
};

const faPlanIncremental = ({ sDirRoot, vsArg, aBaseline, aCurrent }) => {
  const fFull = ( sReason, vaInvalidation = []) => ({ bFull: true, sReason,
    vsRunTestFile: null, vsInput: vsArg.slice(), cReusedTestFiles: 0,
    vaInvalidation });
  if( !aBaseline || aBaseline.nSchema !== 1
    || !aBaseline.bComplete || !Array.isArray( aBaseline.vaRecord )
    || !aBaseline.aState
  ){ return fFull( "no complete reusable coverage baseline" ); }
  if( !aBaseline.aState.aTestSpecs ){
    return fFull( "baseline lacks per-test specification relationships" );
  }
  if( aBaseline.aState.nTestEvidenceSchema !== 2
    || !aBaseline.aState.aTestParse || !aBaseline.aState.aTestMapping
    || !aBaseline.aState.aContract?.aEnvironment
    || !aBaseline.aState.aContract?.aSuiteInput
  ){ return fFull( "baseline lacks per-test parser, mapping, specification, and execution-input evidence" ); }
  if( aCurrent.sProblem ){ return fFull( aCurrent.sProblem ); }
  const aBeforeContract = aBaseline.aState.aContract || {};
  const aNowContract = aCurrent.aContract || {};
  const vsSharedContract = [ "sConfig", "sRuntime",
    "sRunner" ];
  if( vsSharedContract.some(( sKey ) => JSON.stringify( aBeforeContract[ sKey ] )
    !== JSON.stringify( aNowContract[ sKey ] ))){
    return fFull( "test configuration, environment, parser, dependency graph, or runner changed" );
  }
  if(( aCurrent.vaUnexaminedConfigPath || []).length ){
    return fFull( "test configuration has dynamic or unresolved dependencies" );
  }
  const aChanges = faChangedInputs( aBaseline, aCurrent, sDirRoot );
  if( aChanges.sProblem ){ return fFull( aChanges.sProblem ); }
  const aResolved = faArgsResolved( vsArg, aCurrent, aBaseline, sDirRoot );
  if( aResolved.vaProblem.length ){
    return { bError: true, vaProblem: aResolved.vaProblem };
  }
  const vsChanged = new Set( aChanges.vsChanged );
  const vsTestPath = new Set( Object.keys( aCurrent.aTestUnits || {} ));
  const vsCodePath = new Set( Object.entries( aCurrent.aFile || {})
    .filter(([, a ]) => a.sKind === "source").map(([ sPath ]) => sPath ));
  const vsSpecPath = new Set( Object.entries( aCurrent.aFile || {})
    .filter(([, a ]) => a.sKind === "spec").map(([ sPath ]) => sPath ));
  const vsRun = new Set();
  const vaInvalidation = [];
  const asMappingChanged = new Set();
  if( aBeforeContract.sParser !== aNowContract.sParser ){
    vaInvalidation.push( "parser fingerprint changed; comparing parsed test and mapping evidence" );
  }
  const vaCodeChanged = [];
  const vsSpecChanged = new Set();
  for( const sPath of vsChanged ){
    const aBefore = aBaseline.aState.aFile?.[ sPath ];
    const aAfter = aCurrent.aFile?.[ sPath ];
    const sKind = aAfter?.sKind || aBefore?.sKind;
    if( sKind === "config" || sKind === "sidecar" ){
      return fFull( `shared test input changed: ${sPath}` );
    }
    if( vsSpecPath.has( sPath ) || aBefore?.sKind === "spec" ){
      const aPaths = [ aBaseline.aState.aTagPath || {}, aCurrent.aTagPath || {} ];
      aPaths.forEach(( aTagPath ) => Object.entries( aTagPath ).forEach(([ sTag, vsPath ]) => {
        if( sTag.startsWith( "#s-" ) && vsPath.includes( sPath )){
          vsSpecChanged.add( sTag );
        }
      }));
      vaInvalidation.push( `specification input changed: ${sPath}` );
      const asSpec = vsSpecChanged;
      [ aBaseline.aState.aTestSpecs, aCurrent.aTestSpecs ].forEach(( aTestSpecs ) => {
        Object.entries( aTestSpecs || {}).forEach(([ sTest, vsSpec ]) => {
          if( vsSpec.some(( sSpec ) => asSpec.has( sSpec ))){
            asMappingChanged.add( sTest );
          }
        });
      });
      continue;
    }
    if( vsTestPath.has( sPath ) || aBefore?.sKind === "test" ){
      if( aAfter?.sKind === "test" ){ vsRun.add( sPath ); }
      vaInvalidation.push( `test file changed: ${sPath}` );
      continue;
    }
    if( sKind === "source" ){
      if(( aCurrent.vaConfigDependencyPath || []).includes( sPath )){
        return fFull( `test configuration dependency changed: ${sPath}` );
      }
      vaCodeChanged.push( sPath );
      vaInvalidation.push( `source file changed: ${sPath}` );
      continue;
    }
    return fFull( `changed input cannot be classified safely: ${sPath}` );
  }
  const aBeforeParse = aBaseline.aState.aTestParse || {};
  const aNowParse = aCurrent.aTestParse || {};
  const aBeforeMapping = aBaseline.aState.aTestMapping || {};
  const aNowMapping = aCurrent.aTestMapping || {};
  for( const sPath of Object.keys( aCurrent.aTestUnits || {} )){
    if( JSON.stringify( aBeforeParse[ sPath ])
      !== JSON.stringify( aNowParse[ sPath ])){
      vsRun.add( sPath );
      vaInvalidation.push( `parser-derived test identity changed: ${sPath}` );
    }
    if( JSON.stringify( aBeforeMapping[ sPath ])
      !== JSON.stringify( aNowMapping[ sPath ])){
      asMappingChanged.add( sPath );
    }
  }
  const aBeforeEnv = aBeforeContract.aEnvironment || {};
  const aNowEnv = aNowContract.aEnvironment || {};
  const vsEnvironmentChanged = Array.from( new Set([
    ...Object.keys( aBeforeEnv ), ...Object.keys( aNowEnv )
  ])).filter(( sName ) => aBeforeEnv[ sName ] !== aNowEnv[ sName ]).sort();
  const aBeforeSuite = aBeforeContract.aSuiteInput || {};
  const aNowSuite = aNowContract.aSuiteInput || {};
  const vsSuiteName = Array.from( new Set([
    ...Object.keys( aBeforeSuite ), ...Object.keys( aNowSuite )
  ])).sort();
  const fvsSuiteTests = ( sSuite, aSuite ) => {
    const sDirectory = ( aSuite?.sDirectory || "." ).replace( /\/$/u, "" );
    const asFile = new Set( aBaseline.vaRecord.filter(( aRecord ) => (
      aRecord.sSuite === sSuite
    )).map(( aRecord ) => aRecord.sPathTest ));
    Object.keys( aCurrent.aTestUnits || {}).forEach(( sPath ) => {
      if( sDirectory === "." || sDirectory === "" || sPath === sDirectory
        || sPath.startsWith( sDirectory + "/" )){ asFile.add( sPath ); }
    });
    return Array.from( asFile ).filter(( sPath ) => (
      aCurrent.aTestUnits?.[ sPath ] !== undefined
    )).sort();
  };
  const bPathChanged = vsEnvironmentChanged.includes( "PATH" );
  const vsOtherEnvironmentChanged = vsEnvironmentChanged.filter(( sName ) => (
    sName !== "PATH"
  ));
  const vaPathSensitive = Array.from( new Set([
    ...( aBaseline.aState.vaPathSensitiveTestPath || []),
    ...( aCurrent.vaPathSensitiveTestPath || [])
  ]));
  for( const sSuite of vsSuiteName ){
    const aBeforeSuiteInput = aBeforeSuite[ sSuite ];
    const aNowSuiteInput = aNowSuite[ sSuite ];
    if( !aBeforeSuiteInput || !aNowSuiteInput ){
      return fFull( `suite execution inputs are missing: ${sSuite}` );
    }
    const vsSuiteEnvChanged = vsOtherEnvironmentChanged.filter(( sName ) => (
      aBeforeSuiteInput.aEnvironment?.[ sName ]
        !== aNowSuiteInput.aEnvironment?.[ sName ]
    ));
    const bToolsChanged = JSON.stringify( aBeforeSuiteInput.aTool )
      !== JSON.stringify( aNowSuiteInput.aTool )
      || JSON.stringify( aBeforeSuiteInput.aJest )
        !== JSON.stringify( aNowSuiteInput.aJest );
    const vaTests = fvsSuiteTests( sSuite, aNowSuiteInput );
    if( aNowSuiteInput.vaUnexamined?.length ){
      if( vsSuiteEnvChanged.length || bPathChanged || bToolsChanged ){
        vaTests.forEach(( sPath ) => vsRun.add( sPath ));
        vaInvalidation.push( `unresolved suite execution input: ${sSuite}` );
      }
    } else if( vsSuiteEnvChanged.length ){
      vaTests.forEach(( sPath ) => vsRun.add( sPath ));
      vaInvalidation.push( `environment input changed for ${sSuite}: ${vsSuiteEnvChanged.join( ", " )}` );
    } else if( bToolsChanged ){
      vaTests.forEach(( sPath ) => vsRun.add( sPath ));
      vaInvalidation.push( `runner executable changed for ${sSuite}` );
    } else if( bPathChanged ){
      vaPathSensitive.filter(( sPath ) => vaTests.includes( sPath ))
        .forEach(( sPath ) => vsRun.add( sPath ));
      if( vaPathSensitive.some(( sPath ) => vaTests.includes( sPath ))){
        vaInvalidation.push( `PATH-dependent subprocess evidence changed for ${sSuite}` );
      }
    }
  }
  if( JSON.stringify( aBeforeSuite ) !== JSON.stringify( aNowSuite )
    || vsEnvironmentChanged.length
  ){
    vaInvalidation.push( `shared execution fingerprints changed: ${vsEnvironmentChanged.join( ", " ) || "suite tool inputs"}` );
  }
  const maReachable = aCurrent.aReachable || {};
  const maPreviousRecord = new Map( aBaseline.vaRecord.map(( aRecord ) => [
    aRecord.sPathTest, aRecord
  ]));
  const vsUncertainTest = new Set();
  ( aCurrent.vaUnexaminedTestPath || []).forEach(( sPath ) => (
    vsUncertainTest.add( sPath )
  ));
  const asUncertainSource = new Set( aCurrent.vaUnexaminedSourcePath || []);
  if( asUncertainSource.size ){
    Object.entries( maReachable ).forEach(([ sTest, vsReach ]) => {
      if( vsReach.some(( sPath ) => asUncertainSource.has( sPath ))
        || maPreviousRecord.get( sTest )
          && Array.from( asUncertainSource ).some(( sPath ) => (
            Object.hasOwn( maPreviousRecord.get( sTest ).aFile || {}, sPath )
          ))
      ){
        vsUncertainTest.add( sTest );
      }
    });
  }
  for( const aRecord of aBaseline.vaRecord ){
    if(( aRecord.vaUnmeasured || []).length ){
      vsUncertainTest.add( aRecord.sPathTest );
    }
  }
  for( const sPath of vaCodeChanged ){
    let cHit = 0;
    Object.entries( maReachable ).forEach(([ sTest, vsReach ]) => {
      if( vsReach.includes( sPath )){ vsRun.add( sTest ); cHit++; }
    });
    aBaseline.vaRecord.forEach(( aRecord ) => {
      if( Object.hasOwn( aRecord.aFile || {}, sPath )){
        vsRun.add( aRecord.sPathTest ); cHit++;
      }
    });
    vsUncertainTest.forEach(( sTest ) => vsRun.add( sTest ));
    if( cHit === 0 && vsUncertainTest.size === 0 ){
      vaInvalidation.push( `no recorded test dependency reaches ${sPath}` );
    }
  }
  const aBeforeReachable = aBaseline.aState.aReachable || {};
  Object.entries( aCurrent.aReachable || {}).forEach(([ sPath, vsReach ]) => {
    if( JSON.stringify( aBeforeReachable[ sPath ]) !== JSON.stringify( vsReach ) ){
      vsRun.add( sPath );
      vaInvalidation.push( `transitive dependency map changed: ${sPath}` );
    }
  });
  const vsDeletedTest = Object.entries( aBaseline.aState.aFile || {})
    .filter(([ sPath, aFile ]) => (
      aFile.sKind === "test" && !Object.hasOwn( aCurrent.aFile || {}, sPath )
    ))
    .map(([ sPath ]) => sPath );
  vsDeletedTest.forEach(( sPath ) => maPreviousRecord.delete( sPath ));
  const vsAddedTest = Array.from( vsTestPath ).filter(( sPath ) => (
    !aBaseline.aState.aFile?.[ sPath ]
  ));
  vsAddedTest.forEach(( sPath ) => vsRun.add( sPath ));
  if( vsAddedTest.length ){
    vaInvalidation.push( `new test files: ${vsAddedTest.join( ", " )}` );
  }
  const vsBaselineTest = new Set( aBaseline.vaRecord.map(( a ) => a.sPathTest ));
  const vsMissingRecord = Array.from( vsTestPath ).filter(( sPath ) => (
    !vsBaselineTest.has( sPath ) && !vsRun.has( sPath )
  ));
  if( vsMissingRecord.length ){
    vsMissingRecord.forEach(( sPath ) => vsRun.add( sPath ));
    vaInvalidation.push( `test records missing: ${vsMissingRecord.join( ", " )}` );
  }
  const vsRunArray = Array.from( vsRun ).filter(( sPath ) => vsTestPath.has( sPath )).sort();
  const cTotalUnits = Object.values( aCurrent.aTestUnits || {})
    .reduce(( c, vaUnit ) => c + vaUnit.length, 0 );
  const cAffectedUnits = fcTestUnitsForFiles( aCurrent, vsRunArray );
  if( cTotalUnits > 0 && cAffectedUnits / cTotalUnits >= 0.6 ){
    return fFull(
      `affected tests meet full-run threshold: ${cAffectedUnits}/${cTotalUnits} test units (60%)`,
      vaInvalidation
    );
  }
  const vsReusedTestFile = Array.from( vsTestPath ).filter(( sPath ) => (
    !vsRunArray.includes( sPath )
  ));
  return {
    bFull: false,
    vsRunTestFile: vsRunArray,
    vsInput: vsArg.slice(),
    vaInvalidation,
    vaMappingChanged: Array.from( asMappingChanged ).sort(),
    vaUnresolved: [],
    cReusedTestFiles: Math.max( 0, vsTestPath.size - vsRunArray.length ),
    cExecutedTestFiles: vsRunArray.length,
    cReusedTestUnits: fcTestUnitsForFiles( aCurrent, vsReusedTestFile ),
    cExecutedTestUnits: fcTestUnitsForFiles( aCurrent, vsRunArray ),
    cDeletedTestFiles: vsDeletedTest.length,
    vaCodeChanged,
    vaUnresolved: ( aCurrent.aContract?.aUnexamined || []).flatMap(( aEntry ) => (
      ( aEntry[ 1 ] || []).map(( sReason ) => `${aEntry[ 0 ]}: ${sReason}`)
    )),
    aPreviousRecord: maPreviousRecord
  };
};

const faRecordsMerge = ( aPrevious, vaCurrent, aPlan, aCurrent ) => {
  const maRecord = new Map();
  if( !aPlan.bFull ){
    ( aPrevious.vaRecord || []).forEach(( aRecord ) => {
      if( !aPlan.vsRunTestFile.includes( aRecord.sPathTest )
        && aCurrent.aTestUnits[ aRecord.sPathTest ] !== undefined
      ){
        const aRetained = { ...aRecord, aFile: { ...( aRecord.aFile || {}) }};
        ( aPlan.vaCodeChanged || []).forEach(( sPath ) => {
          delete aRetained.aFile[ sPath ];
        });
        maRecord.set( aRecord.sSuite + "\0" + aRecord.sPathTest, aRetained );
      }
    });
  }
  vaCurrent.forEach(( aRecord ) => maRecord.set(
    aRecord.sSuite + "\0" + aRecord.sPathTest, aRecord
  ));
  return Array.from( maRecord.values()).sort(( aA, aB ) => (
    aA.sSuite.localeCompare( aB.sSuite )
    || aA.sPathTest.localeCompare( aB.sPathTest )
  ));
};

const faSuiteSummaries = ( vaRecord ) => {
  const maSuite = new Map();
  vaRecord.forEach(( aRecord ) => {
    const aSum = maSuite.get( aRecord.sSuite ) || {
      cPassed: 0, cFailed: 0, cSkipped: 0
    };
    if( aRecord.aSummary ){
      aSum.cPassed += aRecord.aSummary.cPassed || 0;
      aSum.cFailed += aRecord.aSummary.cFailed || 0;
      aSum.cSkipped += aRecord.aSummary.cSkipped || 0;
    }
    maSuite.set( aRecord.sSuite, aSum );
  });
  return Object.fromEntries( maSuite );
};

const fWriteIncrementalRunReport = ( aRun, aMeasurement, fWriteErr ) => {
  fWriteErr( `concord test: ${aRun.bFullFallback ? "full fallback" : "incremental"}`
    + ( aRun.sFallback ? ` (${aRun.sFallback})` : "" ) + "\n" );
  fWriteErr( `concord test: inputs: ${( aRun.vsInput || []).join( ", " )}\n` );
  fWriteErr( `concord test: ${aRun.cExecutedTestFiles} test files executed, `
    + `${aRun.cReusedTestFiles} reused (${aRun.cExecutedTestUnits} test units executed, `
    + `${aRun.cReusedTestUnits} reused); ${aRun.cExecutedSuites} suites executed, `
    + `${aRun.cReusedSuites} suites reused\n` );
  fWriteErr( `concord test: ${aRun.cExecutedSourceFiles} source files executed, `
    + `${aRun.cReusedSourceFiles} source files reused\n` );
  fWriteErr( `concord test: ${aRun.cMappingFilesRechecked || 0} test files had `
    + `Concord relationship mappings rechecked without test execution\n` );
  fWriteErr( `concord test: elapsed ${aRun.nElapsedMs} ms\n` );
  ( aRun.vaInvalidation || []).forEach(( sReason ) => fWriteErr(
    `concord test: invalidated: ${sReason}\n`
  ));
  ( aRun.vaMappingChanged || []).forEach(( sPath ) => fWriteErr(
    `concord test: mapping rechecked: ${sPath}\n`
  ));
  ( aRun.vaUnresolved || []).forEach(( sReason ) => fWriteErr(
    `concord test: unresolved dependency evidence: ${sReason}\n`
  ));
  fWriteErr( `concord test: measurement revision ${aMeasurement.sRevision || "unknown"}\n` );
};

const fWriteIncrementalState = ( sDirRoot, aState ) => {
  const sPath = fsPathIncremental( sDirRoot );
  const sTemp = sPath + "." + process.pid + "." + crypto.randomBytes( 6 ).toString( "hex" ) + ".tmp";
  try{
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sTemp, JSON.stringify( aState ));
    fs.renameSync( sTemp, sPath );
    return true;
  } catch{
    try{ fs.rmSync( sTemp, { force: true }); } catch{}
    return false;
  }
};

// @implements s-5c73df
// @implements s-3f92e6
// @implements s-vo9wty
// @tested-by #ut-v6q2m8
// #im-cc123fac
const faIncrementalStateRead = ( sDirRoot ) => {
  try{
    const aState = JSON.parse( fs.readFileSync( fsPathIncremental( sDirRoot ), "utf8" ));
    return aState?.nSchema === 1 && aState.bComplete
      && Array.isArray( aState.vaRecord )
      && fbMeasurementVersionSupported( aState.aMeasurement )
      && aState.aState ? aState : null;
  } catch{ return null; }
};

module.exports = {
  sIncrementalFile,
  fsDigest,
  fsConfigInput,
  faEnvironmentForTests,
  fsPathIncremental,
  faCurrentRunState,
  faExecutableIdentity,
  faSuiteInputs,
  faPlanIncremental,
  faRecordsMerge,
  faSuiteSummaries,
  fWriteIncrementalRunReport,
  fWriteIncrementalState,
  faIncrementalStateRead,
  faStaticDependencies,
  faReachable,
  fcTestUnitsForFiles,
  faTestUnitsFromModel,
  faTestSpecsFromModel,
  fvsGitChanged,
  fsResolveDependency,
  fConfigFiles
};
