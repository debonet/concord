"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { faContextModel, fsFingerprintParser } = require( "./spec-map-index.js" );
const { faTreeData } = require( "./tree-data.js" );
const {
  faIndex, faMergeChangedFiles, fbSameStat
} = require( "./tag-retrieval-index.js" );

const nIndexVersion = 3;

// @implements s-fby4i7
// @implements s-s5zllo
// @implements s-u70hpl
// @implements s-ns244i
// @implements s-21k5g0
// @implements s-dbjmdg
// #im-294e94eb
// @tested-by #ut-r3my1z
const fsCacheDir = ( sRoot ) => {
  const sGit = path.join( sRoot, ".git" );
  try{
    if( fs.statSync( sGit ).isDirectory()){
      return path.join( sGit, "spec-map", "cache" );
    }
  }
  catch( xError ){}
  return path.join( sRoot, "tmp", "spec-map", "cache" );
};

const faStat = ( sPath ) => {
  try{
    const aStat = fs.statSync( sPath, { bigint: true });
    return {
      sPath, bDirectory: aStat.isDirectory(),
      sSize: aStat.size.toString(), sMtimeNs: aStat.mtimeNs.toString()
    };
  }
  catch( xError ){ return null;}
};

const fvaParents = ( sRoot, sPath ) => {
  const vaPart = path.relative( sRoot, sPath ).split( path.sep );
  const vaPath = [ sRoot ];
  for( let n = 1; n < vaPart.length; n++ ){
    vaPath.push( path.join( sRoot, ...vaPart.slice( 0, n )));
  }
  return vaPath;
};

const faIdentity = ( sRoot, aProject ) => {
  const aReader = aProject.reader;
  const vaInput = aReader.fvaSpec()
    .concat( aReader.fvaTest(), aReader.faFilesRead().vaGuided );
  const maFile = new Map( vaInput.map(( aFile ) => {
    const sStatPath = path.join( sRoot, aFile.sPath );
    const aTargetStat = faStat( sStatPath );
    const sSidecarPath = aFile.sPathSidecar === undefined
      ? null : path.resolve( sRoot, aFile.sPathSidecar );
    const aSidecarStat = sSidecarPath === null
      ? null : faStat( sSidecarPath );
    return [ aFile.sPath, {
      sPath: aFile.sPath, bDirectory: false, sStatPath,
      sSize: aTargetStat?.sSize, sMtimeNs: aTargetStat?.sMtimeNs,
      sSidecarPath, sSidecarSize: aSidecarStat?.sSize,
      sSidecarMtimeNs: aSidecarStat?.sMtimeNs
    }];
  }));
  const vaRoot = aReader.fvsDirExpanded(
    ( aReader.aConfig.dirs_specs || [ "specs" ])
      .concat( aReader.aConfig.dirs_intents || [],
        aReader.aConfig.dirs_guidance || [], aReader.aConfig.vsDirRead || [],
        aReader.aConfig.vsDirTest || [],
        aReader.aConfig.vaSuite.flatMap(( aSuite ) => aSuite.vsDir ))
  );
  const asDir = new Set([ sRoot, ...vaRoot.map(( sDir ) => (
    path.resolve( sRoot, sDir )
  )) ]);
  maFile.forEach(( aFile ) => fvaParents(
    sRoot, path.join( sRoot, aFile.sPath )
  ).forEach(( sDir ) => asDir.add( sDir )));
  const vaParserPath = [ "spec-map.js", "tree.js", "tree-data.js",
    "tree-navigation.js", "tree-source-data.js", "tag-retrieval.js",
    "tag-retrieval-cache.js", "tag-retrieval-index.js",
    "languages/index.js", ...fs.readdirSync( path.join( __dirname, "languages" ))
      .filter(( sName ) => sName.endsWith( ".js" ) && sName !== "index.js" )
      .map(( sName ) => path.join( "languages", sName )) ];
  return {
    nIndexVersion,
    sParserFingerprint: fsFingerprintParser( aReader.aConfig ),
    vaFile: Array.from( maFile.values()).sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath )
    )),
    vaDirs: Array.from( asDir, faStat ).filter( Boolean )
      .sort(( aA, aB ) => aA.sPath.localeCompare( aB.sPath )),
    vaParser: vaParserPath.map(( sPath ) => (
      faStat( path.join( __dirname, sPath ))
    )).filter( Boolean ),
    aSettings: faStat( path.join( sRoot, "concord.json" ))
  };
};

const fbFresh = ( aCache, sRoot ) => {
  if( aCache?.nIndexVersion !== nIndexVersion || aCache.sRoot !== sRoot
    || !Array.isArray( aCache.vaFile ) || !Array.isArray( aCache.vaDirs )
    || !Array.isArray( aCache.vaParser ) || !Array.isArray( aCache.vaById )
  ){ return false;}
  const fbCurrent = ( vaStat ) => vaStat.every(( aSaved ) => {
    const bTargetCurrent = fbSameStat(
      aSaved, faStat( aSaved.sStatPath || aSaved.sPath )
    );
    if( !bTargetCurrent || aSaved.sSidecarPath === null
      || aSaved.sSidecarPath === undefined
    ){ return bTargetCurrent;}
    const aSidecarStat = faStat( aSaved.sSidecarPath );
    return aSidecarStat !== null
      && aSaved.sSidecarSize === aSidecarStat.sSize
      && aSaved.sSidecarMtimeNs === aSidecarStat.sMtimeNs;
  });
  return fbCurrent( aCache.vaFile ) && fbCurrent( aCache.vaDirs )
    && fbCurrent( aCache.vaParser )
    && fbSameStat( aCache.aSettings, faStat(
      path.join( sRoot, "concord.json" )
    ));
};

const faReadCache = ( sPath ) => {
  try{ return JSON.parse( fs.readFileSync( sPath, "utf8" ));}
  catch( xError ){ return null;}
};

const fWriteCache = ( sPath, aCache ) => {
  const sTemp = sPath + "." + process.pid + "."
    + crypto.randomBytes( 8 ).toString( "hex" ) + ".tmp";
  try{
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sTemp, JSON.stringify( aCache ));
    fs.renameSync( sTemp, sPath );
  }
  catch( xError ){
    try{ fs.rmSync( sTemp, { force: true });}
    catch( xIgnored ){}
  }
};

const faLookupIndex = ( sRoot, fModel = faContextModel, fTree = faTreeData ) => {
  const sPathCache = path.join( fsCacheDir( sRoot ), "tag-lookup.json" );
  const aCache = faReadCache( sPathCache );
  if( fbFresh( aCache, sRoot )){
    return { aCache, sProblem: null };
  }
  const aProject = fModel( sRoot );
  if( aProject.sProblem !== null ){
    return { aCache: null, sProblem: aProject.sProblem };
  }
  const aFresh = faMergeChangedFiles(
    aCache, faIndex( aProject, faIdentity( sRoot, aProject ), fTree )
  );
  fWriteCache( sPathCache, aFresh );
  return { aCache: aFresh, sProblem: null };
};

module.exports = { faLookupIndex, fbFresh };
