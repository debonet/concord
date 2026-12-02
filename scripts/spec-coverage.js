"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsPosix, fbPathInScope, fxJsonRead } = require(
  "./spec-coverage-collect.js"
);
const {
  fsDirOut, fsPathMeasurement, SuiteRunner, fzMeasure
} = require( "./spec-coverage-measure.js" );
const {
  LinkReader,
  ReviewReader,
  faMapJoined,
  faReview,
  fsReport,
  faMapFile,
  fsFile,
  fsSid
} = require( "./spec-coverage-map.js" );
const { ConfigReader } = require( "./concord-config.js" );

const sFileMap = "map.json";

const faMapForRoot = ( aCtx, aMeasurement ) => faMapJoined({
  sDirRoot: aCtx.sDirRoot,
  aMeasurement,
  aLinks: new LinkReader( aCtx.sDirRoot, aCtx.aConfig ).faLinks()
});

// @implements s-xd7yc0@45836a2
// @implements s-g4fddq@4dae6be
// @tested-by #t-68lgdx
// @tested-by #t-42fcdv
// @tested-by #t-mh20p2
const fzReport = ( aCtx, aMeasurement ) => {
  const aMap = faMapForRoot( aCtx, aMeasurement );
  const sPathReview = aCtx.aCoverage.sPathReview;
  fs.writeFileSync(
    path.join( fsDirOut( aCtx.sDirRoot ), sFileMap ),
    JSON.stringify( faMapFile( aMap ))
  );
  aCtx.fWrite( fsReport( aMap, faReview(
    new ReviewReader( aCtx.sDirRoot, sPathReview ).fsText(), aMap, sPathReview
  )));
  return 0;
};

// @implements s-q18fnp@16fcb05
// @implements s-lhwdqe@03f70a8
// @tested-by #t-hz4ze6
// @tested-by #t-gzzc7m
// @tested-by #t-ope517
// @tested-by #t-cf7amt
const fsProblemForId = ( sId, cMarker ) => (
  cMarker === 0
    ? "spec-coverage: no spec marks " + sId + "\n"
    : "spec-coverage: " + sId + " is marked at " + cMarker + " places\n"
);

const fzSid = ( aCtx, aMeasurement, sId ) => {
  const aMap = faMapForRoot( aCtx, aMeasurement );
  const vaMarker = aMap.aLinks.aModel.avaMarkerForId.get( sId ) || [];
  if( vaMarker.length !== 1 ){
    aCtx.fWriteErr( fsProblemForId( sId, vaMarker.length ));
    return 1;
  }
  aCtx.fWrite( fsSid( aMap, vaMarker[ 0 ]));
  return 0;
};

// @implements s-kmdwax@72be12e
// @implements s-sy3erx@af25b4e
// @implements s-m9434k@ce26ae6
// @tested-by #t-q4i8j4
// @tested-by #t-1udr1p
// @tested-by #t-zjjmpy
const fsScopeShown = ( vsDirSource ) => vsDirSource
  .map(( sDir ) => sDir.replace( /\/*$/, "/" ))
  .join( ", " );

const fzFile = ( aCtx, aMeasurement, sArg ) => {
  const vsDirSource = aCtx.aCoverage.vsDirSource;
  const sPath = fsPosix( path.relative(
    aCtx.sDirRoot, path.resolve( aCtx.sDirRoot, sArg || "" )
  ));
  if( !fbPathInScope( sPath, vsDirSource )){
    aCtx.fWriteErr( "spec-coverage: " + sArg + " is not source in scope ("
      + fsScopeShown( vsDirSource ) + ")\n" );
    return 1;
  }
  aCtx.fWrite( fsFile( faMapForRoot( aCtx, aMeasurement ), sPath ));
  return 0;
};

const afzQueryForFlag = {
  "--report": ( aCtx, aMeasurement ) => fzReport( aCtx, aMeasurement ),
  "--sid": ( aCtx, aMeasurement, sArg ) => fzSid( aCtx, aMeasurement, sArg ),
  "--file": ( aCtx, aMeasurement, sArg ) => fzFile( aCtx, aMeasurement, sArg )
};

// @implements s-xd7yc0@45836a2
// @implements s-xd7yc0@45836a2
// @implements s-q18fnp@16fcb05
// @implements s-qmobm8@0f37080
// @implements s-bbd75g@9d2bf8c
// @tested-by #t-983hw4
// @tested-by #t-npynki
// @tested-by #t-42fcdv
// @tested-by #t-hz4ze6
// @tested-by #t-gzzc7m
// @tested-by #t-ope517
// @tested-by #t-cf7amt
const fzQuery = ( aCtx, vsArg ) => {
  const aMeasurement = fxJsonRead( fsPathMeasurement( aCtx.sDirRoot ));
  if( aMeasurement === null ){
    aCtx.fWriteErr( "spec-coverage: no completed measurement under "
      + "tmp/spec-coverage/; run npm run spec-coverage first\n" );
    return 1;
  }
  return afzQueryForFlag[ vsArg[ 0 ]]( aCtx, aMeasurement, vsArg[ 1 ]);
};

// @implements s-c4ht17@d637c42
// @implements s-sywry8@9ecbcbb
// @implements s-vn5mcf@35ccc16
// @implements s-k77gwh@280fec1
// @implements s-toq51s@2181080
// @tested-by #t-un3j77
// @tested-by #t-jvpl25
// @tested-by #t-wde2ol
// @tested-by #t-rcis2u
// @tested-by #t-gxm5w6
// @tested-by #t-d0fom9
const fzMeasureAndReport = ( aCtx ) => {
  fs.mkdirSync( fsDirOut( aCtx.sDirRoot ), { recursive: true });
  const zMeasure = fzMeasure( aCtx );
  if( zMeasure !== 0 ){ return zMeasure;}
  return fzReport( aCtx, fxJsonRead( fsPathMeasurement( aCtx.sDirRoot )));
};

// @implements s-4j8qm7@89b7c16
// @tested-by #t-ab2crx
const fsProblemForConfig = ( aRead ) => {
  if( aRead.sProblem !== null ){ return aRead.sProblem;}
  return aRead.aConfig.aCoverage === undefined
    ? "concord.json declares no coverage"
    : null;
};

// @implements s-sywry8@9ecbcbb
// @implements s-pa182t@8008053
// @implements s-4jegoj@05acd9f
// @implements s-xd7yc0@45836a2
// @implements s-bbd75g@9d2bf8c
// @implements s-nk7r14@3eaebff
// @implements s-itmj4d@3ddad3d
// @implements s-toq51s@2181080
// @implements s-w8ivpb@ffb0e3a
// @implements s-4j8qm7@89b7c16
// @tested-by #t-42fcdv
// @tested-by #t-983hw4
// @tested-by #t-hxc57m
// @tested-by #t-h1wo7r
// @tested-by #t-dal7u5
// @tested-by #t-wde2ol
// @tested-by #t-un3j77
// @tested-by #t-d0fom9
// @tested-by #t-mj5p4x
// @tested-by #t-biutq5
// @tested-by #t-6jky3h
// @tested-by #t-zy0bmh
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps ) => {
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  const sProblem = fsProblemForConfig( aRead );
  if( sProblem !== null ){
    fWriteErr( "spec-coverage: " + sProblem + "\n" );
    return 2;
  }
  const aCtx = {
    sDirRoot,
    aConfig: aRead.aConfig,
    aCoverage: aRead.aConfig.aCoverage,
    fWrite,
    fWriteErr,
    runner: ( aDeps || {}).runner || new SuiteRunner( sDirRoot, fWriteErr ),
    fsTime: ( aDeps || {}).fsTime || (() => new Date().toISOString())
  };
  if( vsArg.length === 0 ){ return fzMeasureAndReport( aCtx );}
  if( Object.hasOwn( afzQueryForFlag, vsArg[ 0 ])){
    return fzQuery( aCtx, vsArg );
  }
  fWriteErr( "spec-coverage: unknown argument " + vsArg[ 0 ]
    + "; use --report, --sid <id> or --file <path>\n" );
  return 2;
};

module.exports = { fzMain };
