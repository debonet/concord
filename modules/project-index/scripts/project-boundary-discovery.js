"use strict";

const fs = require( "fs" );
const path = require( "path" );

const fsPosix = ( sPath ) => path.posix.normalize(
  String( sPath || "" ).replace( /\\/g, "/" )
);
const fbInside = ( sPath, sRoot ) => sPath === sRoot
  || sPath.startsWith( sRoot.replace( /\/$/u, "" ) + "/" );
const faGitMarker = ( sRoot, sRelative ) => {
  const sPath = path.join( sRoot, sRelative, ".git" );
  try{
    const aStat = fs.lstatSync( sPath );
    if( aStat.isDirectory()){ return { kind: "directory", initialized: true }; }
    if( !aStat.isFile()){ return null; }
    const sText = fs.readFileSync( sPath, "utf8" );
    const aGitDir = /^gitdir:\s*(.+?)\s*$/mu.exec( sText );
    if( !aGitDir ){ return { kind: "file", initialized: false }; }
    const sGitDir = path.resolve( path.dirname( sPath ), aGitDir[ 1 ] );
    let bInitialized = false;
    try{ bInitialized = fs.statSync( sGitDir ).isDirectory(); }
    catch{}
    return { kind: "file", initialized: bInitialized };
  } catch{ return null; }
};

// @implements s-6g7x4i
// @implements s-6g7x4j
// @implements s-6g7x4k
// @implements s-6g7x5k
// @implements s-6g7x4h
// @implements s-6g7x5d
// @implements s-6g7x4n
// @implements s-6g7x52
// @implements s-6g7x54
// @implements s-6g7x4d
// @implements s-6g7x4f
// @implements s-6g7x4g
// #im-6a18d3f2
// @tested-by #ut-prjbd1
// @tested-by #ut-prjbd3
// @tested-by #ut-prjbd6
// @tested-by #ut-prjbd7
// @tested-by #ut-prjbd8
// @tested-by #ut-prjbdc
const faProjectBoundaryInventory = ( sRoot, aConfig, vaReadDirectory ) => {
  const sProject = path.resolve( sRoot );
  const vaConfigured = Array.isArray( aConfig?.child_projects )
    ? aConfig.child_projects : [];
  const maConfigured = new Map( vaConfigured.map(( aChild ) => [
    fsPosix( aChild.path ), aChild
  ]));
  const vsExclude = new Set( maConfigured.keys() );
  const vaIssue = [];
  const vaChildStatus = [];
  const fIssue = ( code, message, sPath = null, project_id = null ) => {
    vaIssue.push({ code, message, path: sPath, project_id });
  };
  const sParentId = aConfig?.project_id || null;
  if( vaConfigured.length && !sParentId ){
    fIssue( "project-id", "parent concord.json needs a project_id when child_projects are configured" );
  }
  const vsIds = new Set();
  vaConfigured.forEach(( aChild ) => {
    const sChildPath = fsPosix( aChild.path );
    if( aChild.project_id === sParentId ){
      fIssue( "duplicate-project-id", "child project id must differ from the parent project id", sChildPath, aChild.project_id );
    }
    if( vsIds.has( aChild.project_id )){
      fIssue( "duplicate-project-id", `child project id ${aChild.project_id} is configured more than once`, sChildPath, aChild.project_id );
    }
    vsIds.add( aChild.project_id );
    const sChildRoot = path.resolve( sProject, sChildPath );
    if( sChildRoot === sProject || !sChildRoot.startsWith( sProject + path.sep )){
      fIssue( "unsafe-child-root", `child project path ${sChildPath} escapes the parent project`, sChildPath, aChild.project_id );
      return;
    }
    let sCheck = sProject, bSymlink = false;
    for( const sPart of sChildPath.split( "/" )){
      sCheck = path.join( sCheck, sPart );
      try{ if( fs.lstatSync( sCheck ).isSymbolicLink()){ bSymlink = true; break; } }
      catch{ break; }
    }
    if( bSymlink ){
      fIssue( "unsafe-child-root", `child project path ${sChildPath} traverses a symbolic link`, sChildPath, aChild.project_id );
      return;
    }
    let aStat;
    try{ aStat = fs.statSync( sChildRoot ); }
    catch{
      vaChildStatus.push({ ...aChild, status: "missing" });
      if( aChild.required ){
        fIssue( "missing-child-project", `required child project ${sChildPath} is missing`, sChildPath, aChild.project_id );
      }
      return;
    }
    if( !aStat.isDirectory()){
      vaChildStatus.push({ ...aChild, status: "invalid-root" });
      fIssue( "missing-child-project", `child project ${sChildPath} is not a directory`, sChildPath, aChild.project_id ); return;
    }
    const nIssuesBeforeChild = vaIssue.length;
    const aGitMarker = faGitMarker( sProject, sChildPath );
    if( aChild.kind === "git-subproject" && !aGitMarker ){
      fIssue( "missing-child-git-marker", `${sChildPath} is configured as a Git subproject but has no .git directory or file`, sChildPath, aChild.project_id );
    } else if( aChild.kind === "git-subproject" && !aGitMarker.initialized ){
      fIssue( "uninitialized-child-checkout", `${sChildPath} has a .git file whose gitdir is missing or invalid`, sChildPath, aChild.project_id );
    }
    const sChildConfigPath = path.join( sChildRoot, "concord.json" );
    let aChildConfig;
    try{ aChildConfig = JSON.parse( fs.readFileSync( sChildConfigPath, "utf8" )); }
    catch{
      vaChildStatus.push({ ...aChild, status: "unadopted" });
      fIssue( "unadopted-child-project", `${sChildPath} has no readable Concord concord.json`, sChildPath, aChild.project_id );
      return;
    }
    if( aChildConfig.project_id !== aChild.project_id ){
      fIssue( "child-project-id-mismatch", `${sChildPath} concord.json project_id does not match the configured child id`, sChildPath, aChild.project_id );
    }
    const sAgentsPath = path.join( sChildRoot, "AGENTS.md" );
    let sAgents;
    try{ sAgents = fs.readFileSync( sAgentsPath, "utf8" ); }
    catch{ sAgents = ""; }
    if( !/^This project uses Concord\.$/mu.test( sAgents )){
      fIssue( "unadopted-child-project", `${sChildPath} root AGENTS.md does not declare Concord adoption`, sChildPath, aChild.project_id );
    }
    const sLocalPackage = path.join( sChildRoot, "node_modules", "@debonet", "concord" );
    if( !fs.existsSync( path.join( sLocalPackage, "package.json" ))
      || !fs.existsSync( path.join( sLocalPackage, "bin", "concord" ))
    ){
      fIssue( "missing-child-concord", `${sChildPath} has no installed child-local @debonet/concord executable`, sChildPath, aChild.project_id );
    }
    let aChildModuleMap;
    const sModuleMapPath = path.join( sChildRoot, ".concord", "module-map.json" );
    try{ aChildModuleMap = JSON.parse( fs.readFileSync( sModuleMapPath, "utf8" )); }
    catch{
      fIssue( "missing-child-module-map", `${sChildPath} has no readable accepted child module map`, sChildPath, aChild.project_id );
    }
    if( aChildModuleMap && ( aChildModuleMap.schema_version !== 2
      || !Array.isArray( aChildModuleMap.modules )
    )){
      fIssue( "invalid-child-module-map", `${sChildPath} child module map has an invalid schema`, sChildPath, aChild.project_id );
    }
    if( aChild.module_id && Array.isArray( aChildModuleMap?.modules )
      && aChildModuleMap.modules.filter(( aModule ) => aModule?.id === aChild.module_id ).length !== 1
    ){
      fIssue( "child-module-mismatch", `${sChildPath} child module map must contain exactly one ${aChild.module_id}`, sChildPath, aChild.project_id );
    }
    vaChildStatus.push({ ...aChild,
      aModuleMap: aChildModuleMap || null,
      status: vaIssue.length === nIssuesBeforeChild ? "ready" : "invalid" });
  });
  const vsIgnored = new Set( aConfig?.vsDirIgnored || [] );
  const asSeen = new Set();
  const fVisit = ( sRel ) => {
    const sNormalized = fsPosix( sRel );
    if( sNormalized && vsExclude.has( sNormalized )){ return; }
    const sFull = path.join( sProject, sRel );
    let vaEntry;
    try{ vaEntry = fs.readdirSync( sFull, { withFileTypes: true }); }
    catch{ return; }
    for( const aEntry of vaEntry ){
      if( !aEntry.isDirectory() || vsIgnored.has( aEntry.name )){ continue; }
      const sEntry = sRel ? path.join( sRel, aEntry.name ) : aEntry.name;
      const sEntryPosix = fsPosix( sEntry );
      if( asSeen.has( sEntryPosix )){ continue; }
      asSeen.add( sEntryPosix );
      const aGitMarker = faGitMarker( sProject, sEntryPosix );
      if( aGitMarker ){
        vsExclude.add( sEntryPosix );
        if( !maConfigured.has( sEntryPosix )){
          fIssue( "undeclared-child-project", `nested Git root ${sEntryPosix} is excluded from the parent index; register it in child_projects`, sEntryPosix );
        }
        continue;
      }
      if( Array.from( maConfigured.keys()).some(( sChild ) => (
        fbInside( sEntryPosix, sChild ) || fbInside( sChild, sEntryPosix )
      ))){ continue; }
      fVisit( sEntry );
    }
  };
  ( vaReadDirectory || aConfig?.vsDirRead || []).forEach(( sDir ) => {
    if( !String( sDir ).includes( "*" )){ fVisit( sDir ); }
  });
  for( let n = 0; n < vaConfigured.length; n += 1 ){
    for( let m = n + 1; m < vaConfigured.length; m += 1 ){
      const sA = fsPosix( vaConfigured[ n ].path );
      const sB = fsPosix( vaConfigured[ m ].path );
      if( fbInside( sA, sB ) || fbInside( sB, sA )){
        fIssue( "overlapping-child-projects", `child project roots ${sA} and ${sB} overlap`, sA, vaConfigured[ n ].project_id );
      }
    }
  }
  return { vsExcludedRoot: Array.from( vsExclude ).sort(), vaIssue, vaChildStatus };
};

module.exports = { faProjectBoundaryInventory, fsPosix };
