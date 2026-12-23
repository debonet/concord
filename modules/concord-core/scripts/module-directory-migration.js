"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );

const sMapPath = ".concord/module-map.json";
const sJournalPath = ".concord/module-directory-migration.json";
const fsPosix = ( sPath ) => String( sPath || "" ).replace( /\\/g, "/" );
const fsHash = ( sText ) => crypto.createHash( "sha256" ).update( sText ).digest( "hex" );

// @implements s-huhbqr
// @implements s-3s61pu
// @implements s-nq7d9v
// @implements s-ucx1vq
// @implements s-flv6y2
// @implements s-udc6rw
// @tested-by #ut-mdmig1
// @tested-by #ut-mdmig2
// @tested-by #ut-mdmig3
// @tested-by #ut-mdmig4
// @tested-by #it-mdmg09
// @tested-by #it-mdmg11
// #im-18140215
const faModuleDirectoryMigrationPlan = ( sRoot, aDeps = {}) => {
  const fExists = aDeps.existsSync || fs.existsSync;
  const fRead = aDeps.readFileSync || fs.readFileSync;
  const fStat = aDeps.lstatSync || fs.lstatSync;
  const fReadDir = aDeps.readdirSync || fs.readdirSync;
  const aIssue = [];
  const fIssue = ( code, message, extra = {}) => aIssue.push({ code, message, ...extra });
  const sAbsoluteRoot = path.resolve( sRoot );
  const sMapAbsolute = path.join( sAbsoluteRoot, sMapPath );
  if( !fExists( sMapAbsolute )){
    return { aMap: null, vaMove: [], vaRewrite: [], vaIssue: [
      { code: "module-map-missing", message: sMapPath + " does not exist" }
    ] };
  }
  let aMap, sMapBefore;
  try { sMapBefore = fRead( sMapAbsolute, "utf8" ); aMap = JSON.parse( sMapBefore ); }
  catch( e ){
    return { aMap: null, vaMove: [], vaRewrite: [], vaIssue: [
      { code: "module-map-read", message: sMapPath + ": " + e.message }
    ] };
  }
  if( aMap?.schema_version !== 2 || !Array.isArray( aMap.modules )){
    return { aMap: null, vaMove: [], vaRewrite: [], vaIssue: [
      { code: "module-map-shape", message: sMapPath + " must contain a schema-version-2 module map" }
    ] };
  }
  const vaHashRoot = aMap.modules.filter(( a ) => (
    /^module-[a-f0-9]{16}$/u.test( path.posix.basename( fsPosix( a.directory )))
  ));
  if( vaHashRoot.length === 0 ){
    return { aMap, vaMove: [], vaRewrite: [], vaIssue: [], bNoop: true };
  }
  const vsParent = new Set( aMap.modules.map(( a ) => path.posix.dirname( fsPosix( a.directory ))));
  if( vsParent.size !== 1 || vsParent.has( "." ) || vsParent.has( ".." )){
    fIssue( "module-parent", "accepted module roots must have one safe common parent before migration" );
  }
  const sParent = vsParent.size === 1 ? Array.from( vsParent )[ 0 ] : "";
  const vsReserved = new Set( aMap.modules.filter(( a ) => !vaHashRoot.includes( a ))
    .map(( a ) => fsPosix( a.directory )));
  const vaMove = [];
  const fSlug = ( sName ) => {
    if( typeof sName !== "string" || /[\\/\u0000-\u001f\u007f]/u.test( sName )){ return null; }
    const sSlug = sName.normalize( "NFKD" ).toLowerCase()
      .replace( /[^a-z0-9]+/gu, "-" ).replace( /^-+|-+$/gu, "" )
      .slice( 0, 64 ).replace( /-+$/gu, "" );
    return sSlug || null;
  };
  vaHashRoot.slice().sort(( aA, aB ) => aA.id.localeCompare( aB.id )).forEach(( aModule ) => {
    const sFrom = fsPosix( aModule.directory );
    const sBase = fSlug( aModule.name );
    if( !sBase ){
      fIssue( "module-name-slug", aModule.id + " has no safe semantic directory slug", { module_id: aModule.id });
      return;
    }
    const sFromAbsolute = path.resolve( sAbsoluteRoot, sFrom );
    if( !sFrom || path.posix.isAbsolute( sFrom ) || sFrom.split( "/" ).some(( sPart ) => !sPart || sPart === ".." || sPart === "." )
      || !sFromAbsolute.startsWith( sAbsoluteRoot + path.sep ) ){
      fIssue( "unsafe-module-root", aModule.id + " has an unsafe source root " + sFrom, { module_id: aModule.id, path: sFrom });
      return;
    }
    try {
      let sWalk = sAbsoluteRoot;
      for( const sPart of sFrom.split( "/" )){
        sWalk = path.join( sWalk, sPart );
        if( fStat( sWalk ).isSymbolicLink()){
          fIssue( "unsafe-module-root", sFrom + " traverses a symbolic link", { module_id: aModule.id, path: sFrom });
          return;
        }
      }
      if( !fStat( sFromAbsolute ).isDirectory()){
        fIssue( "missing-module-root", sFrom + " is not a directory", { module_id: aModule.id, path: sFrom });
        return;
      }
    }
    catch( e ){
      fIssue( "missing-module-root", sFrom + " cannot be read: " + e.message, { module_id: aModule.id, path: sFrom });
      return;
    }
    let sSlug = sBase, nSuffix = 2;
    let sTo = path.posix.join( sParent, sSlug );
    while( vsReserved.has( sTo ) || fExists( path.resolve( sAbsoluteRoot, sTo ))){
      const sTail = "-" + nSuffix++;
      sSlug = sBase.slice( 0, 64 - sTail.length ).replace( /-+$/u, "" ) + sTail;
      sTo = path.posix.join( sParent, sSlug );
    }
    vaMove.push({ id: aModule.id, from: sFrom, to: sTo });
    vsReserved.add( sTo );
  });
  if( aIssue.length ){
    return { aMap, vaMove: [], vaRewrite: [], vaIssue: aIssue, sMapBefore };
  }

  const maRename = new Map( vaMove.map(( a ) => [ a.from, a.to ]));
  const vaRewrite = [];
  const maCompatibilityAlias = new Map();
  const fWalk = ( sDir ) => {
    let vaEntry;
    try { vaEntry = fReadDir( sDir, { withFileTypes: true }); }
    catch( e ){ fIssue( "path-scan", path.relative( sAbsoluteRoot, sDir ) + ": " + e.message ); return; }
    vaEntry.sort(( aA, aB ) => aA.name.localeCompare( aB.name )).forEach(( aEntry ) => {
      const sAbsolute = path.join( sDir, aEntry.name );
      const sRelative = fsPosix( path.relative( sAbsoluteRoot, sAbsolute ));
      if( aEntry.isSymbolicLink()){ return; }
      if( aEntry.isDirectory()){
        if([ ".git", "node_modules", "tmp", "coverage" ].includes( aEntry.name )){ return; }
        fWalk( sAbsolute ); return;
      }
      if( !aEntry.isFile() || sRelative === sMapPath || sRelative === sJournalPath ){ return; }
      let bData;
      try { bData = fRead( sAbsolute ); }
      catch( e ){ fIssue( "path-read", sRelative + ": " + e.message ); return; }
      if( bData.includes( 0 )){ return; }
      const sBefore = bData.toString( "utf8" );
      if( !Buffer.from( sBefore, "utf8" ).equals( bData )){ return; }
      const bImmutable = /(?:^|\/)(?:spec|specs|intent|intents)(?:\/|$)/u.test( sRelative )
        || /\{#(?:s|m)-[a-z0-9]+/iu.test( sBefore );
      if( bImmutable ){
        maRename.forEach(( sTo, sFrom ) => {
          if( sBefore.includes( sFrom )
            || sBefore.includes( path.posix.basename( sFrom ))){
            maCompatibilityAlias.set( sFrom, sTo );
          }
        });
        return;
      }
      let sAfter = sBefore;
      maRename.forEach(( sTo, sFrom ) => {
        sAfter = sAfter.split( sFrom ).join( sTo );
        sAfter = sAfter.split( sFrom.replace( /\//g, "\\" )).join( sTo.replace( /\//g, "\\" ));
        const sOldBase = path.posix.basename( sFrom );
        const sNewBase = path.posix.basename( sTo );
        const reRelative = new RegExp( "((?:\\.\\.?/)+)" + sOldBase + "(?=/)", "gu" );
        sAfter = sAfter.replace( reRelative, ( sWhole, sPrefix ) => sPrefix + sNewBase );
        const rePathCall = /((?:path\.(?:join|resolve)|join)\()([^)]{0,400})(\))/gu;
        const reOldLiteral = new RegExp( "([\"'])" + sOldBase + "\\1", "gu" );
        sAfter = sAfter.replace( rePathCall, ( sCall, sOpen, sArgs, sClose ) => {
          if( !reOldLiteral.test( sArgs )){ reOldLiteral.lastIndex = 0; return sCall; }
          reOldLiteral.lastIndex = 0;
          const vaArg = sArgs.split( "," ).map(( sArg ) => sArg.trim());
          const bExactLiteral = vaArg.some(( sArg ) => sArg === `\"${sOldBase}\"`
            || sArg === `'${sOldBase}'` );
          if( !bExactLiteral ){
            fIssue( "ambiguous-path-reference",
              `${sRelative} constructs a module path from an expression containing ${sOldBase}`,
              { path: sRelative, module_path: sFrom });
            return sCall;
          }
          return sOpen + sArgs.replace( reOldLiteral,
            ( sWhole, sQuote ) => sQuote + sNewBase + sQuote ) + sClose;
        });
      });
      if( sAfter !== sBefore ){
        vaRewrite.push({ path: sRelative, before_hash: fsHash( sBefore ), after_text: sAfter,
          after_hash: fsHash( sAfter ) });
      }
    });
  };
  fWalk( sAbsoluteRoot );
  const aNextMap = structuredClone( aMap );
  const maMove = new Map( vaMove.map(( a ) => [ a.id, a.to ]));
  aNextMap.modules.forEach(( aModule ) => {
    if( maMove.has( aModule.id )){ aModule.directory = maMove.get( aModule.id ); }
  });
  const fRewriteMapPaths = ( xValue ) => {
    if( typeof xValue === "string" ){
      let sValue = xValue;
      maRename.forEach(( sTo, sFrom ) => {
        sValue = sValue.split( sFrom ).join( sTo );
        sValue = sValue.split( sFrom.replace( /\//g, "\\" )).join( sTo.replace( /\//g, "\\" ));
        const sOldBase = path.posix.basename( sFrom ), sNewBase = path.posix.basename( sTo );
        const reRelative = new RegExp( "((?:\\.\\.?/)+)" + sOldBase + "(?=/)", "gu" );
        sValue = sValue.replace( reRelative, ( sWhole, sPrefix ) => sPrefix + sNewBase );
      });
      return sValue;
    }
    if( Array.isArray( xValue )){ return xValue.map( fRewriteMapPaths ); }
    if( xValue && typeof xValue === "object" ){
      Object.keys( xValue ).forEach(( sKey ) => { xValue[ sKey ] = fRewriteMapPaths( xValue[ sKey ]); });
    }
    return xValue;
  };
  fRewriteMapPaths( aNextMap );
  return { aMap, aNextMap, vaMove, vaRewrite,
    vaCompatibilityAlias: Array.from( maCompatibilityAlias, ([ from, to ]) => ({ from, to })),
    vaIssue: aIssue, sMapBefore,
    sMapBeforeHash: fsHash( sMapBefore ) };
};

// @implements s-2mw9tf
// @tested-by #ut-mdmig5
// #im-8274d8ad
const fzAtomicText = ( sPath, sText, aDeps = {}) => {
  const fWrite = aDeps.writeFileSync || fs.writeFileSync;
  const fRename = aDeps.renameSync || fs.renameSync;
  const fUnlink = aDeps.unlinkSync || fs.unlinkSync;
  const fMkdir = aDeps.mkdirSync || fs.mkdirSync;
  const fStat = aDeps.statSync || fs.statSync;
  const fChmod = aDeps.chmodSync || fs.chmodSync;
  let nMode = 0o666;
  try { nMode = fStat( sPath ).mode & 0o7777; }
  catch( e ){ if( e.code !== "ENOENT" ){ throw e; } }
  fMkdir( path.dirname( sPath ), { recursive: true });
  const sTemp = sPath + ".tmp-" + process.pid;
  try {
    fWrite( sTemp, sText, { encoding: "utf8", mode: nMode });
    fChmod( sTemp, nMode );
    fRename( sTemp, sPath );
  }
  catch( e ){ try { fUnlink( sTemp ); } catch {} throw e; }
};

const fzAtomicJson = ( sPath, aValue, aDeps = {}) => fzAtomicText(
  sPath, JSON.stringify( aValue, null, 2 ) + "\n", aDeps
);

// @implements s-ar3hig
// @implements s-23cgf3
// @implements s-hbiaw7
// @implements s-udc6rw
// @implements s-flv6y2
// @tested-by #it-mdmg14
// @tested-by #ut-mdmig6
// @tested-by #ut-mdmig7
// @tested-by #ut-mdm14a
// @tested-by #it-mdmg11
// @tested-by #it-mdmg12
// @tested-by #it-mdmg13
// #im-19510802
const fzApplyModuleDirectoryMigration = ( sRoot, fWrite, fWriteErr, aDeps = {}) => {
  const sAbsoluteRoot = path.resolve( sRoot );
  const sJournalAbsolute = path.join( sAbsoluteRoot, sJournalPath );
  const fRename = aDeps.renameSync || fs.renameSync;
  const fRead = aDeps.readFileSync || fs.readFileSync;
  const fWriteFile = aDeps.writeFileSync || fs.writeFileSync;
  const fExists = aDeps.existsSync || fs.existsSync;
  const fUnlink = aDeps.unlinkSync || fs.unlinkSync;
  let aJournal;
  if( fExists( sJournalAbsolute )){
    try { aJournal = JSON.parse( fRead( sJournalAbsolute, "utf8" )); }
    catch( e ){
      fWriteErr( "concord migrate module-directories: unreadable journal: " + e.message + "\n" );
      return 2;
    }
    if( aJournal.schema_version !== 1 || !Array.isArray( aJournal.moves )
      || !Array.isArray( aJournal.rewrites ) || !aJournal.next_map ){
      fWriteErr( "concord migrate module-directories: invalid journal; manual repair is required\n" );
      return 2;
    }
  } else {
    const aPlan = faModuleDirectoryMigrationPlan( sAbsoluteRoot, aDeps );
    if( aPlan.vaIssue.length ){
      fWriteErr( JSON.stringify( aPlan.vaIssue, null, 2 ) + "\n" ); return 2;
    }
    if( aPlan.bNoop ){
      fWrite( "concord migrate module-directories: no hash-named module roots need migration\n" ); return 0;
    }
    aJournal = { schema_version: 1, map_before_hash: aPlan.sMapBeforeHash,
      moves: aPlan.vaMove, rewrites: aPlan.vaRewrite,
      compatibility_aliases: aPlan.vaCompatibilityAlias, next_map: aPlan.aNextMap };
    try { fzAtomicJson( sJournalAbsolute, aJournal, aDeps ); }
    catch( e ){
      fWriteErr( "concord migrate module-directories: cannot write journal: " + e.message + "\n" );
      return 2;
    }
  }
  try {
    for( const aMove of aJournal.moves ){
      const sFrom = path.join( sAbsoluteRoot, aMove.from );
      const sTo = path.join( sAbsoluteRoot, aMove.to );
      const bFrom = fExists( sFrom ), bTo = fExists( sTo );
      if( bFrom && !bTo ){ fRename( sFrom, sTo ); }
      else if( bFrom && bTo ){
        const aAlias = ( aJournal.compatibility_aliases || []).find(( a ) => (
          a.from === aMove.from && a.to === aMove.to
        ));
        const sExpected = path.relative( path.dirname( sFrom ), sTo );
        const bExpectedAlias = aAlias && fs.lstatSync( sFrom ).isSymbolicLink()
          && fs.readlinkSync( sFrom ) === sExpected;
        if( !bExpectedAlias ){
          throw new Error( `directory move ${aMove.from} -> ${aMove.to} is ambiguous; repair the source and target, then rerun --apply` );
        }
      }
      else if( !bFrom && !bTo ){
        throw new Error( `directory move ${aMove.from} -> ${aMove.to} is ambiguous; repair the source and target, then rerun --apply` );
      }
    }
    for( const aAlias of aJournal.compatibility_aliases || [] ){
      const sAliasPath = path.join( sAbsoluteRoot, aAlias.from );
      const sTargetPath = path.join( sAbsoluteRoot, aAlias.to );
      const sExpectedTarget = path.relative( path.dirname( sAliasPath ), sTargetPath );
      if( fExists( sAliasPath )){
        const aStat = fs.lstatSync( sAliasPath );
        const sLinkTarget = aStat.isSymbolicLink() ? fs.readlinkSync( sAliasPath ) : null;
        if( sLinkTarget !== sExpectedTarget ){
          throw new Error( `compatibility alias ${aAlias.from} is occupied; repair it, then rerun --apply` );
        }
      } else {
        fs.symlinkSync( sExpectedTarget, sAliasPath, "dir" );
      }
    }
    for( const aRewrite of aJournal.rewrites ){
      const aRelocated = aJournal.moves.find(( aMove ) => (
        aRewrite.path === aMove.from || aRewrite.path.startsWith( aMove.from + "/" )
      ));
      const sRelative = aRelocated
        ? aRelocated.to + aRewrite.path.slice( aRelocated.from.length )
        : aRewrite.path;
      const sPath = path.join( sAbsoluteRoot, sRelative );
      const sCurrent = fRead( sPath, "utf8" );
      const sCurrentHash = fsHash( sCurrent );
      if( sCurrentHash === aRewrite.after_hash ){ continue; }
      if( sCurrentHash !== aRewrite.before_hash ){
        throw new Error( `${sRelative} changed after migration began; restore or review it, then rerun --apply` );
      }
      fzAtomicText( sPath, aRewrite.after_text, aDeps );
    }
    const sMapAbsolute = path.join( sAbsoluteRoot, sMapPath );
    const sMapCurrent = fRead( sMapAbsolute, "utf8" );
    const sMapCurrentHash = fsHash( sMapCurrent );
    const sMapTarget = JSON.stringify( aJournal.next_map, null, 2 ) + "\n";
    if( sMapCurrentHash !== fsHash( sMapTarget )){
      if( sMapCurrentHash !== aJournal.map_before_hash ){
        throw new Error( `${sMapPath} changed after migration began; restore or review it, then rerun --apply` );
      }
      fzAtomicText( sMapAbsolute, sMapTarget, aDeps );
    }
    fUnlink( sJournalAbsolute );
    fWrite( `concord migrate module-directories: moved ${aJournal.moves.length} roots, updated ${aJournal.rewrites.length} path file(s), and retained ${( aJournal.compatibility_aliases || []).length} immutable-path alias(es)\n` );
    return 0;
  }
  catch( e ){
    fWriteErr( "concord migrate module-directories: interrupted: " + e.message
      + "; rerun concord migrate module-directories --apply to resume\n" );
    return 2;
  }
};

module.exports = { faModuleDirectoryMigrationPlan, fzApplyModuleDirectoryMigration,
  fzAtomicText, sJournalPath, sMapPath, fsHash };
