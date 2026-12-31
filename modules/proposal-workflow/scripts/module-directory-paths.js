"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-bwdbbp
// @implements s-hym1gi
// @tested-by #ut-mdir01
// @tested-by #ut-mdir02
// #im-785b2a31
const fsModuleSlug = ( sName ) => {
  if( typeof sName !== "string" || /[\\/\u0000-\u001f\u007f]/.test( sName )){
    return null;
  }
  const sSlug = sName.normalize( "NFKD" ).toLowerCase()
    .replace( /[^a-z0-9]+/g, "-" ).replace( /^-+|-+$/g, "" )
    .slice( 0, 64 ).replace( /-+$/g, "" );
  return sSlug || null;
};

// @implements s-bfe849
// @tested-by #ut-pdfipe
// #im-efaf9611
const fbSafeParent = ( sParent, sRoot ) => {
  if( typeof sParent !== "string" || !sParent
    || path.posix.isAbsolute( sParent ) || sParent.includes( "\\" )
    || sParent.includes( "*" )
  ){ return false; }
  for( const sPart of sParent.split( "/" )){
    if( !sPart || sPart === "." || sPart === ".." ){ return false; }
  }
  let sRootReal;
  try { sRootReal = fs.realpathSync( sRoot ); }
  catch { return false; }
  let sCurrent = sRootReal;
  for( const sPart of sParent.split( "/" )){
    sCurrent = path.join( sCurrent, sPart );
    if( !fs.existsSync( sCurrent )){ return true; }
    let sResolved;
    try { sResolved = fs.realpathSync( sCurrent ); }
    catch { return false; }
    if( sResolved !== sRootReal
      && !sResolved.startsWith( sRootReal + path.sep )
    ){ return false; }
    try { if( !fs.statSync( sCurrent ).isDirectory() ){ return false; } }
    catch { return false; }
  }
  return true;
};

// @implements s-bsdpeh
// @implements s-ijoekj
// @implements s-l5qcmt
// @implements s-wn6q87
// @implements s-1ft9j8
// @implements s-26b186
// @implements s-parstb
// @implements s-453d53
// @implements s-bfe849
// @implements s-c8w4m2
// @implements s-4j81xk
// @implements s-f1d959
// @tested-by #ut-mdir03
// @tested-by #ut-mdir04
// @tested-by #ut-mdir05
// @tested-by #ut-mdir06
// @tested-by #ut-mdir07
// @tested-by #ut-mdir08
// @tested-by #ut-mdir10
// @tested-by #ut-mdir11
// @tested-by #ut-mdir12
// @tested-by #ut-mpar02
// @tested-by #ut-mdir13
// @tested-by #ut-mdir14
// #im-99107630
const faModuleDirectoryAssignments = ( vaModule, aPrevious = null, sRoot = process.cwd(), aDeps = {}) => {
  const fExists = aDeps.existsSync || fs.existsSync;
  const vaIssue = [];
  const aOldById = new Map(( aPrevious?.modules || []).map(( a ) => [ a.id, a ]));
  const maProposed = new Map(( vaModule || []).map(( a ) => [ a?.id, a ]));
  const vaOldRoots = ( aPrevious?.modules || []).map(( a ) => (
    typeof a.directory === "string" ? a.directory.replace( /\\/g, "/" ) : ""
  ));
  vaOldRoots.forEach(( sDir, nIndex ) => {
    if( !sDir || path.posix.isAbsolute( sDir )
      || sDir.split( "/" ).some(( sPart ) => !sPart || sPart === "." || sPart === ".." )){
      vaIssue.push({ code: "module-root-unsafe",
        message: `accepted module ${aPrevious.modules[ nIndex ].id || "?"} has an unsafe directory root`,
        module_id: aPrevious.modules[ nIndex ].id || null, path: sDir });
    }
  });
  if( vaIssue.length ){
    return { maDirectory: new Map(), vaIssue };
  }
  const aLegacyRoot = ( aPrevious?.modules || []).find(( a ) => (
    /^module-[a-f0-9]{16}$/u.test( path.posix.basename(
      String( a.directory || "" ).replace( /\\/g, "/" )
    ))
  ));
  if( aLegacyRoot ){
    return { maDirectory: new Map(), vaIssue: [{ code: "module-root-legacy",
      message: `accepted module ${aLegacyRoot.id || "?"} has a hash-named root; run concord migrate module-directories before another modularization`,
      module_id: aLegacyRoot.id || null, path: aLegacyRoot.directory }] };
  }
  const vaParent = aDeps.vaParentDirectory || [ "modules" ];
  const maDirectory = new Map();
  const vsReserved = new Set( vaOldRoots );
  const vaExisting = ( vaModule || []).filter(( a ) => aOldById.has( a?.id ));
  vaExisting.forEach(( a ) => {
    const aOld = aOldById.get( a.id );
    maDirectory.set( a.id, aOld.directory );
    if(( a.parent_module_id || null ) !== ( aOld.parent_module_id || null )){
      vaIssue.push({ code: "module-parent-changed",
        message: `accepted module ${a.id} keeps its containing module; parent changes require an explicit migration`,
        module_id: a.id, expected: aOld.parent_module_id || null,
        received: a.parent_module_id || null });
    }
  });
  const vaNew = ( vaModule || []).filter(( a ) => !aOldById.has( a?.id ) )
    .slice().sort(( aA, aB ) => String( aA?.id || "" ).localeCompare( String( aB?.id || "" )));
  const vsActive = new Set();
  const vsAssigned = new Set( vaExisting.map(( a ) => a.id ));
  const faAssign = ( a ) => {
    if( vsAssigned.has( a?.id )){ return maDirectory.get( a.id ) || null; }
    if( vsActive.has( a?.id )){
      vaIssue.push({ code: "module-parent-cycle",
        message: `module parent hierarchy contains a cycle at ${a?.id || "?"}`,
        module_id: a?.id || null });
      return null;
    }
    if( !a || typeof a.id !== "string" || !maProposed.has( a.id )){ return null; }
    vsActive.add( a.id );
    let sParent;
    if( typeof a.parent_module_id === "string" && a.parent_module_id ){
      if( a.parent_directory !== undefined ){
        vaIssue.push({ code: "module-parent-shape",
          message: `nested module ${a.id} cannot also provide parent_directory`,
          module_id: a.id });
        vsActive.delete( a.id );
        return null;
      }
      const aParent = maProposed.get( a.parent_module_id );
      if( !aParent ){
        vaIssue.push({ code: "module-parent-missing",
          message: `module ${a.id} names unknown parent module ${a.parent_module_id}`,
          module_id: a.id, parent_module_id: a.parent_module_id });
        vsActive.delete( a.id );
        return null;
      }
      const sParentRoot = faAssign( aParent );
      if( !sParentRoot ){
        vsActive.delete( a.id );
        return null;
      }
      sParent = path.posix.join( sParentRoot, "modules" );
    }
    else{
      sParent = a.parent_directory;
      if( typeof sParent !== "string" || !vaParent.includes( sParent ) ){
        vaIssue.push({ code: "module-parent",
          message: `top-level module ${a.id} has missing or unconfigured parent ${JSON.stringify( sParent ?? null )}`,
          module_id: a.id, parent_directory: sParent ?? null });
        vsActive.delete( a.id );
        return null;
      }
    }
    if( !fbSafeParent( sParent, sRoot )){
      vaIssue.push({ code: "module-parent-unsafe",
        message: `module ${a.id} has unsafe parent ${JSON.stringify( sParent )}`,
        module_id: a.id, parent_directory: sParent });
      vsActive.delete( a.id );
      return null;
    }
    const sBase = fsModuleSlug( a?.name );
    if( !sBase ){
      vaIssue.push({ code: "module-slug", message: `module ${a?.id || "?"} name cannot form a safe directory slug`, module_id: a?.id || null });
      vsActive.delete( a.id );
      return null;
    }
    let sSlug = sBase, nSuffix = 2;
    const fbTaken = () => {
      const sCandidate = path.posix.join( sParent, sSlug );
      return vsReserved.has( sCandidate )
        || ( fExists( path.resolve( sRoot, sCandidate ))
          && !( aDeps.fAllowExistingRoot || (() => false ))( a, sCandidate ));
    };
    while( fbTaken() ){
      const sSuffix = `-${nSuffix++}`;
      sSlug = sBase.slice( 0, 64 - sSuffix.length ).replace( /-+$/g, "" ) + sSuffix;
    }
    const sDirectory = path.posix.join( sParent, sSlug );
    vsReserved.add( sDirectory );
    maDirectory.set( a.id, sDirectory );
    vsAssigned.add( a.id );
    vsActive.delete( a.id );
    if( a.directory !== undefined && a.directory !== sDirectory ){
      vaIssue.push({ code: "module-directory-proposed",
        message: `module ${a.id} directory must be derived by Concord as ${sDirectory}`,
        module_id: a.id, expected: sDirectory, received: a.directory });
    }
    return sDirectory;
  };
  for( const a of vaNew ){ faAssign( a ); }
  return { maDirectory, vaIssue };
};

module.exports = { fsModuleSlug, faModuleDirectoryAssignments, fbSafeParent };
