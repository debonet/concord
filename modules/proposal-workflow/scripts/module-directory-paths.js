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

// @implements s-q1a6vc
// @implements s-bsdpeh
// @implements s-ijoekj
// @implements s-l5qcmt
// @implements s-wn6q87
// @implements s-1ft9j8
// @implements s-c8w4m2
// @implements s-4j81xk
// @tested-by #ut-mdir03
// @tested-by #ut-mdir04
// @tested-by #ut-mdir05
// @tested-by #ut-mdir06
// @tested-by #ut-mdir07
// @tested-by #ut-mdir08
// @tested-by #ut-mdir10
// @tested-by #ut-mdir11
// @tested-by #ut-mdir12
// #im-99107630
const faModuleDirectoryAssignments = ( vaModule, aPrevious = null, sRoot = process.cwd(), aDeps = {}) => {
  const fExists = aDeps.existsSync || fs.existsSync;
  const vaIssue = [];
  const aOldById = new Map(( aPrevious?.modules || []).map(( a ) => [ a.id, a ]));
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
  const vsParents = new Set( vaOldRoots.map(( sDir ) => path.posix.dirname( sDir )));
  if( vsParents.size > 1 ){
    return { maDirectory: new Map(), vaIssue: [{ code: "module-parent",
      message: "accepted module roots do not share one module parent" }] };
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
  const sParent = vaOldRoots.length ? Array.from( vsParents )[ 0 ] : "modules";
  const maDirectory = new Map();
  const vsReserved = new Set( vaOldRoots );
  const vaExisting = ( vaModule || []).filter(( a ) => aOldById.has( a?.id ));
  vaExisting.forEach(( a ) => maDirectory.set( a.id, aOldById.get( a.id ).directory ));
  const vaNew = ( vaModule || []).filter(( a ) => !aOldById.has( a?.id ) )
    .slice().sort(( aA, aB ) => String( aA?.id || "" ).localeCompare( String( aB?.id || "" )));
  vaNew.forEach(( a ) => {
    const sBase = fsModuleSlug( a?.name );
    if( !sBase ){
      vaIssue.push({ code: "module-slug", message: `module ${a?.id || "?"} name cannot form a safe directory slug`, module_id: a?.id || null });
      return;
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
    if( a.directory !== undefined && a.directory !== sDirectory ){
      vaIssue.push({ code: "module-directory-proposed",
        message: `module ${a.id} directory must be derived by Concord as ${sDirectory}`,
        module_id: a.id, expected: sDirectory, received: a.directory });
    }
  });
  return { maDirectory, vaIssue };
};

module.exports = { fsModuleSlug, faModuleDirectoryAssignments };
