"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faImplementationRegions } = require( "./modularization-regions.js" );
const { faReadActiveModuleMap } = require( "./module-validation.js" );

// @implements s-go6glv
// @implements s-bjdptb
// @implements s-q2ics7
// @implements s-00apys
// @implements s-apekh3
// @implements s-axxvxq
// @implements s-hgg5s9
// @implements s-127wfi
// @implements s-0qzdtr
// @implements s-6j6qbn
// @implements s-j1y46h
// @implements s-v6h2kn
// @implements s-a3j8wf
// @implements s-t4c8mx
// @implements s-g9w2rv
// @implements s-5th05m
// @implements s-n1onkx
// @tested-by #ut-twqw37
// @tested-by #ut-vapkxb
// @tested-by #ut-xc40bv
// @tested-by #ut-xc41bv
// #im-cf519eba
const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );
const fsSnapshotPath = ( reader ) => path.join(
  reader.aParseCache.sPath, "validation-index.json"
);
const fsTag = ( sId ) => sId && ( sId.startsWith( "#" ) ? sId : "#" + sId );
const fsMetadata = ( aFile, sRoot ) => {
  if( !aFile || !aFile.sPath || aFile.nSize === undefined
    || aFile.sMtimeNs === undefined
  ){ return null; }
  const aSidecar = aFile.sPathSidecar
    ? (() => {
      try{
        const aStat = fs.statSync( path.join( sRoot, aFile.sPathSidecar ), {
          bigint: true
        });
        return [ aFile.sPathSidecar, aStat.size.toString(), aStat.mtimeNs.toString() ];
      }
      catch{ return [ aFile.sPathSidecar, "missing" ]; }
    })()
    : null;
  return JSON.stringify([
    String( aFile.nSize ), String( aFile.sMtimeNs ), !!aFile.bSide,
    aFile.sPathSidecar || null, aSidecar
  ]);
};

const faSourceMetadata = ( reader, aModel ) => {
  const maFile = new Map();
  const fAdd = ( vaFile ) => ( vaFile || []).forEach(( aFile ) => {
    const sPath = fsPosix( aFile.sPath );
    maFile.set( sPath, fsMetadata( aFile, reader.sDirRoot ));
  });
  if( Array.isArray( aModel.vaSourceFastCheck )){
    fAdd( aModel.vaSourceFastCheck );
  } else {
    fAdd( reader.fvaSpec?.() );
    fAdd( reader.fvaTest?.() );
    fAdd( reader.faFilesRead?.().vaGuided );
  }
  return maFile;
};

const faFiles = ( aModel, maMetadata ) => {
  const maFile = new Map();
  const fAdd = ( aFiles, sKind ) => ( aFiles || []).forEach(( aFile ) => {
    if( !aFile || typeof aFile.sPath !== "string" ){ return; }
    const sPath = fsPosix( aFile.sPath );
    const aEntry = maFile.get( sPath ) || {
      path: sPath, kinds: [], metadata: maMetadata.get( sPath ) || null,
      artifacts: [], modules: []
    };
    if( !aEntry.kinds.includes( sKind )){ aEntry.kinds.push( sKind ); }
    maFile.set( sPath, aEntry );
  });
  fAdd( aModel.vaSpecParsed, "spec" );
  fAdd( aModel.vaTestParsed, "test" );
  fAdd( aModel.vaCode, "code" );
  return maFile;
};

const faSnapshot = ( reader, aModel ) => {
  const maMetadata = faSourceMetadata( reader, aModel );
  const maFile = faFiles( aModel, maMetadata );
  const maArtifactFile = new Map();
  const vaEdge = [];
  const fArtifact = ( sIdRaw, sPath ) => {
    const sId = fsTag( sIdRaw );
    if( !sId || !sPath ){ return; }
    const sFile = fsPosix( sPath );
    const aFile = maFile.get( sFile );
    if( !aFile ){ return; }
    if( !aFile.artifacts.includes( sId )){ aFile.artifacts.push( sId ); }
    maArtifactFile.set( sId, sFile );
    vaEdge.push([ "file:" + sFile, sId ]);
  };
  ( aModel.vaMarker || []).forEach(( aMarker ) => {
    fArtifact( aMarker.sId, aMarker.sPath );
  });
  faImplementationRegions( aModel ).forEach(( aRegion ) => {
    fArtifact( aRegion.implementation_id, aRegion.path );
    ( aRegion.specification_ids || []).forEach(( sSpec ) => (
      vaEdge.push([ fsTag( aRegion.implementation_id ), fsTag( sSpec ) ])
    ));
    ( aRegion.test_unit_ids || []).forEach(( sTest ) => (
      vaEdge.push([ fsTag( aRegion.implementation_id ), fsTag( sTest ) ])
    ));
    ( aRegion.integration_test_unit_ids || []).forEach(( sTest ) => (
      vaEdge.push([ fsTag( aRegion.implementation_id ), fsTag( sTest ) ])
    ));
  });
  ( aModel.vaCallTest || []).forEach(( aCall ) => {
    if( !aCall.sUnitId ){ return; }
    const sId = fsTag( aCall.sUnitId );
    fArtifact( sId, aCall.sPath );
    ( aCall.vaStmtLinked || aCall.vaStmt || []).forEach(( aStmt ) => {
      if( aStmt.sId ){ vaEdge.push([ sId, fsTag( aStmt.sId ) ]); }
    });
  });
  ( aModel.aRootRefs?.vaList || []).forEach(( aList ) => {
    if( aList.sReason !== null ){ return; }
    ( aList.vaRef || []).forEach(( aRef ) => {
      if( aRef.sReason === null && aRef.aTarget?.sId ){
        vaEdge.push([ fsTag( aList.aMarker.sId ), fsTag( aRef.aTarget.sId ) ]);
      }
    });
  });
  ( aModel.aRootRefs?.vaInclusion || []).forEach(( aIncl ) => {
    if( aIncl.sReason === null && aIncl.aMarker?.sId && aIncl.aTarget?.sId ){
      vaEdge.push([ fsTag( aIncl.aMarker.sId ), fsTag( aIncl.aTarget.sId ) ]);
    }
  });
  ( aModel.vaSupersession || []).forEach(( aSupersession ) => {
    vaEdge.push([ fsTag( aSupersession.sOld ), fsTag( aSupersession.sNew ) ]);
  });
  const aModuleMap = faReadActiveModuleMap( reader.sDirRoot );
  const maModuleFiles = new Map();
  ( aModuleMap.aMap?.modules || []).forEach(( aModule ) => {
    const sModule = "module:" + aModule.id;
    const sDirectory = typeof aModule.directory === "string"
      ? aModule.directory.replace( /\/$/u, "" ) : "";
    const vsOwnedFile = [];
    maFile.forEach(( aFile ) => {
      const bDirectoryOwned = sDirectory !== ""
        && ( aFile.path === sDirectory || aFile.path.startsWith( sDirectory + "/" ));
      const bExplicitlyOwned = ( aModule.source_files || []).includes( aFile.path );
      if( !bDirectoryOwned && !bExplicitlyOwned ){ return; }
      if( !aFile.modules.includes( aModule.id )){ aFile.modules.push( aModule.id ); }
      vsOwnedFile.push( aFile.path );
      vaEdge.push([ "file:" + aFile.path, sModule ]);
    });
    maModuleFiles.set( sModule, { aModule, vsOwnedFile });
    ( aModule.dependencies || []).forEach(( sDependency ) => (
      vaEdge.push([ sModule, "module:" + sDependency ])
    ));
  });
  const vaEdgeUnique = Array.from( new Set( vaEdge
    .filter(( vaPair ) => vaPair[ 0 ] && vaPair[ 1 ])
    .map( JSON.stringify ))).map(( sEdge ) => JSON.parse( sEdge ));
  const maNeighbors = new Map();
  vaEdgeUnique.forEach(([ sA, sB ]) => {
    [ [ sA, sB ], [ sB, sA ] ].forEach(([ sFrom, sTo ]) => {
      const vsNeighbor = maNeighbors.get( sFrom ) || [];
      vsNeighbor.push( sTo ); maNeighbors.set( sFrom, vsNeighbor );
    });
  });
  const maRecord = new Map();
  maFile.forEach(( aFile ) => {
    maRecord.set( "file:" + aFile.path, JSON.stringify({
      metadata: aFile.metadata, artifacts: aFile.artifacts.slice().sort(),
      kinds: aFile.kinds.slice().sort(), modules: aFile.modules.slice().sort()
    }));
  });
  maArtifactFile.forEach(( sPath, sId ) => {
    maRecord.set( sId, JSON.stringify({
      path: sPath,
      file: maFile.get( sPath )?.metadata || null,
      relationships: ( maNeighbors.get( sId ) || []).slice().sort()
    }));
  });
  maModuleFiles.forEach(({ aModule, vsOwnedFile }, sModule ) => {
    maRecord.set( sModule, JSON.stringify({
      module: aModule, files: vsOwnedFile.sort()
    }));
  });
  return {
    schema_version: 3,
    config_fingerprint: JSON.stringify( reader.aConfig ),
    parser_fingerprint: reader.aParseCache.sFingerprint,
    files: Array.from( maFile.values()).map(( aFile ) => ({
      ...aFile,
      artifacts: aFile.artifacts.sort(),
      kinds: aFile.kinds.sort(), modules: aFile.modules.sort()
    })).sort(( aA, aB ) => aA.path.localeCompare( aB.path )),
    module_map: aModuleMap.aMap,
    module_map_problem: aModuleMap.sProblem,
    edges: vaEdgeUnique,
    records: Object.fromEntries( maRecord )
  };
};

const faPreviousSnapshot = ( reader ) => {
  try{
    const aSnapshot = JSON.parse( fs.readFileSync( fsSnapshotPath( reader ), "utf8" ));
    const bFiles = Array.isArray( aSnapshot?.files ) && aSnapshot.files.every(( aFile ) => (
      typeof aFile?.path === "string" && Array.isArray( aFile.kinds )
        && Array.isArray( aFile.artifacts ) && Array.isArray( aFile.modules )
        && ( aFile.metadata === null || typeof aFile.metadata === "string" )
    ));
    const bEdges = Array.isArray( aSnapshot?.edges ) && aSnapshot.edges.every(( aEdge ) => (
      Array.isArray( aEdge ) && aEdge.length === 2
        && aEdge.every(( sNode ) => typeof sNode === "string" )
    ));
    const bRecords = aSnapshot?.records && typeof aSnapshot.records === "object"
      && !Array.isArray( aSnapshot.records );
    return aSnapshot?.schema_version === 3 && bFiles && bEdges && bRecords
      ? aSnapshot : null;
  }
  catch{ return null; }
};

const fzWriteSnapshot = ( reader, aSnapshot ) => {
  const sPath = fsSnapshotPath( reader );
  const sTemp = sPath + "." + process.pid + ".tmp";
  try{
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sTemp, JSON.stringify( aSnapshot ) + "\n" );
    fs.renameSync( sTemp, sPath );
    return true;
  }
  catch{
    try{ fs.rmSync( sTemp, { force: true });} catch{}
    return false;
  }
};

const faInputs = ( vsInput, aPrevious, aCurrent, sRoot ) => {
  const maPath = new Map( aCurrent.files.map(( aFile ) => [ aFile.path, aFile ]));
  const maOldPath = new Map(( aPrevious?.files || []).map(( aFile ) => [ aFile.path, aFile ]));
  const maTag = new Map();
  [ ...( aPrevious?.files || []), ...aCurrent.files ].forEach(( aFile ) => {
    aFile.artifacts.forEach(( sId ) => {
      const vaPath = maTag.get( fsTag( sId )) || new Set();
      vaPath.add( aFile.path ); maTag.set( fsTag( sId ), vaPath );
    });
  });
  const vaPath = [];
  const vaTag = [];
  const vaProblem = [];
  vsInput.forEach(( sInput ) => {
    const sPath = path.posix.normalize( fsPosix( sInput ));
    const bTag = sInput.startsWith( "#" )
      || /^#?[a-z]{1,4}-[a-z0-9]+$/u.test( sInput )
        && !maPath.has( sPath ) && !maOldPath.has( sPath );
    if( bTag ){
      const sId = fsTag( sInput );
      const vaCurrent = new Set( aCurrent.files.filter(( aFile ) => (
        aFile.artifacts.includes( sId )
      )).map(( aFile ) => aFile.path ));
      const vaFound = Array.from( vaCurrent.size
        ? vaCurrent : maTag.get( sId ) || [] );
      if( vaFound.length !== 1 ){
        vaProblem.push( vaFound.length ? `ambiguous tag ${sInput}` : `unknown tag ${sInput}` );
      } else { vaPath.push( vaFound[ 0 ] ); vaTag.push( sId ); }
      return;
    }
    if( path.posix.isAbsolute( sPath ) || sPath === "." || sPath === ""
    ){
      vaProblem.push( `invalid project-relative path ${sInput}` ); return;
    }
    const sAbsolute = path.resolve( sRoot, sPath );
    if( sAbsolute !== sRoot && !sAbsolute.startsWith( sRoot + path.sep )){
      vaProblem.push( `invalid project-relative path ${sInput}` ); return;
    }
    if( !maPath.has( sPath ) && !maOldPath.has( sPath )){
      vaProblem.push( `unknown project file ${sInput}` ); return;
    }
    vaPath.push( sPath );
  });
  return {
    vaPath: Array.from( new Set( vaPath )).sort(),
    vaTag: Array.from( new Set( vaTag )).sort(), vaProblem
  };
};

const faNodeChanges = ( aPrevious, aCurrent ) => {
  const maOld = aPrevious?.records || {};
  const maNew = aCurrent.records || {};
  const vsChanged = new Set();
  const vsDeleted = new Set();
  const vsAdded = new Set();
  new Set([ ...Object.keys( maOld ), ...Object.keys( maNew ) ]).forEach(( sNode ) => {
    if( maOld[ sNode ] === maNew[ sNode ] ){ return; }
    if( sNode.startsWith( "file:" )){ return; }
    if( maOld[ sNode ] === undefined ){ vsAdded.add( sNode ); }
    else if( maNew[ sNode ] === undefined ){ vsDeleted.add( sNode ); }
    else { vsChanged.add( sNode ); }
  });
  return { vsChanged, vsDeleted, vsAdded };
};

const faAffected = ( aPrevious, aCurrent, vaInputPath, vaInputTag, vaChangedNode ) => {
  const vaEdge = [ ...( aPrevious?.edges || []), ...aCurrent.edges ];
  const maDependents = new Map();
  const maArtifactsByFile = new Map();
  vaEdge.forEach(([ sSource, sTarget ]) => {
    if( sSource.startsWith( "file:" ) && sTarget.startsWith( "#" )){
      const sPath = sSource.slice( 5 );
      const vsArtifact = maArtifactsByFile.get( sPath ) || new Set();
      vsArtifact.add( sTarget ); maArtifactsByFile.set( sPath, vsArtifact );
    }
    if( !sSource.startsWith( "#" ) || !sTarget.startsWith( "#" )){ return; }
    const vsNext = maDependents.get( sTarget ) || new Set();
    vsNext.add( sSource ); maDependents.set( sTarget, vsNext );
  });
  const vsVisited = new Set([ ...vaInputTag, ...vaChangedNode ]);
  vaInputPath.forEach(( sPath ) => {
    ( maArtifactsByFile.get( fsPosix( sPath )) || []).forEach(( sTag ) => (
      vsVisited.add( sTag )
    ));
  });
  const vaQueue = Array.from( vsVisited );
  while( vaQueue.length ){
    const sCurrent = vaQueue.shift();
    ( maDependents.get( sCurrent ) || []).forEach(( sNext ) => {
      if( vsVisited.has( sNext )){ return; }
      vsVisited.add( sNext ); vaQueue.push( sNext );
    });
    // An implementation's tested-by relationship points to the test it needs
    // as evidence. Include those tests when implementation code changes.
    if( /^#im-/u.test( sCurrent )){
      vaEdge.forEach(([ sSource, sTarget ]) => {
        if( sSource === sCurrent && /^#(?:ut|it)-/u.test( sTarget )
          && !vsVisited.has( sTarget )
        ){
          vsVisited.add( sTarget ); vaQueue.push( sTarget );
        }
      });
    }
  }
  return Array.from( vsVisited ).sort();
};

// @implements s-j6p4r8
// @tested-by #ut-y5g6o1
// #im-cca04211
const faIncrementalState = ( reader, aModel, vsInput ) => {
  const aPrevious = faPreviousSnapshot( reader );
  const aCurrent = faSnapshot( reader, aModel );
  const aInputs = faInputs( vsInput, aPrevious, aCurrent, reader.sDirRoot );
  if( aInputs.vaProblem.length ){ return { ...aInputs, aPrevious, aCurrent }; }
  const maCurrent = new Map( aCurrent.files.map(( aFile ) => [ aFile.path, aFile ]));
  const maPrevious = new Map(( aPrevious?.files || []).map(( aFile ) => [ aFile.path, aFile ]));
  let sFallback = null;
  if( !aPrevious ){ sFallback = "relationship index absent or incompatible"; }
  else if( aPrevious.config_fingerprint !== aCurrent.config_fingerprint
    || aPrevious.parser_fingerprint !== aCurrent.parser_fingerprint
  ){ sFallback = "project configuration or parser fingerprint changed"; }
  else if( JSON.stringify( aPrevious.module_map )
    !== JSON.stringify( aCurrent.module_map )
    || aPrevious.module_map_problem !== aCurrent.module_map_problem
  ){ sFallback = "accepted module map changed"; }
  else if( aCurrent.files.some(( aFile ) => aFile.metadata === null ) ){
    sFallback = "source fast-check metadata unavailable";
  }
  else {
    for( const sPath of new Set([ ...maCurrent.keys(), ...maPrevious.keys() ]) ){
      if( aInputs.vaPath.includes( sPath )){ continue; }
      if( maCurrent.get( sPath )?.metadata !== maPrevious.get( sPath )?.metadata ){
        sFallback = `unrequested indexed input changed: ${sPath}`; break;
      }
    }
  }
  const aChanges = faNodeChanges( aPrevious, aCurrent );
  const vsChangedNode = new Set([ ...aChanges.vsChanged, ...aChanges.vsDeleted,
    ...aChanges.vsAdded ]);
  const vaChangedTag = Array.from( new Set([ ...aChanges.vsChanged,
    ...aChanges.vsAdded ])).filter(( sNode ) => sNode.startsWith( "#" )).sort();
  const vaDeletedTag = Array.from( aChanges.vsDeleted )
    .filter(( sNode ) => sNode.startsWith( "#" )).sort();
  let vaAffected = faAffected( aPrevious, aCurrent, aInputs.vaPath,
    aInputs.vaTag, vsChangedNode );
  if( sFallback ){ vaAffected = Object.keys( aCurrent.records )
    .filter(( sNode ) => !sNode.startsWith( "file:" )).sort(); }
  if( aCurrent.files.some(( aFile ) => aFile.metadata === null ) ){
    return { ...aInputs, aPrevious, aCurrent, vaAffected, vaChangedTag,
      vaDeletedTag, bNoBaseline: aPrevious === null,
      sFallback: sFallback || "source fast-check metadata unavailable" };
  }
  if( !fzWriteSnapshot( reader, aCurrent )){
    sFallback = "relationship index cache could not be persisted";
    vaAffected = Object.keys( aCurrent.records )
      .filter(( sNode ) => !sNode.startsWith( "file:" )).sort();
  }
  return { ...aInputs, aPrevious, aCurrent, vaAffected, vaChangedTag,
    vaDeletedTag, bNoBaseline: aPrevious === null, sFallback };
};

module.exports = { faIncrementalState, faAffected,
  faResolveInputs: faInputs, faCurrentSnapshot: faSnapshot,
  faPreviousSnapshot };
