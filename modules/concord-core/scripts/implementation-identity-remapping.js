"use strict";

const crypto = require( "crypto" );

// @implements s-bnd023
// @implements s-w9e7ta
// @implements s-ovfhvf
// @implements s-0hpg5i
// @implements s-unp9g6
// @implements s-7uo4ag
// @implements s-3a2w97
// @implements s-03zimm
// @implements s-q69lmx
// @implements s-ldd87r
// @implements s-6l6aqw
// @implements s-hjbk70
// #im-0c7461ba
// @tested-by #it-3jstkx
// @tested-by #ut-0oyel3
// @tested-by #ut-wiv7uj
// @tested-by #ut-sgq9m9
// @tested-by #ut-wgmxka
// @tested-by #ut-z1e989
// @tested-by #ut-t2ytcz
const fsImplementationIdentityComment = ( sLine, sId, bSide ) => {
  const sIndent = sLine.match( /^\s*/ )[ 0 ];
  if( bSide ){ return sIndent + "#im-" + sId; }
  if( /^\s*\/\/+\s*@implements\b/.test( sLine )){
    return sIndent + sLine.match( /^\s*(\/\/+)/ )[ 1 ]
      + " #im-" + sId;
  }
  if( /^\s*#\s*@implements\b/.test( sLine )){
    return sIndent + "# #im-" + sId;
  }
  if( /^\s*\/\*\s*@implements\b/.test( sLine )){
    return sIndent + "/* #im-" + sId + " */";
  }
  if( /^\s*<!--\s*@implements\b/.test( sLine )){
    return sIndent + "<!-- #im-" + sId + " -->";
  }
  throw new Error(
    "cannot write an implementation identity beside this language directive"
  );
};

const fsLegacyImplementationIdentity = ( aGroup ) => {
  const aRef = aGroup.vaRef[ 0 ];
  const sRange = aGroup.bFileWide ? "whole-file"
    : `L${aRef.nSourceStartLine}-L${aRef.nSourceEndLine - 1}`;
  return crypto.createHash( "sha256" )
    .update( `${aGroup.sPath}:${sRange}`, "utf8" )
    .digest( "hex" ).slice( 0, 8 );
};

const fsNewImplementationIdentity = ( aGroup, asUsed ) => {
  const aRef = aGroup.vaRef[ 0 ];
  const sCreationLocation = aGroup.bFileWide
    ? `L${aGroup.nLastLine}`
    : `L${aRef.nSourceStartLine}-L${aRef.nSourceEndLine - 1}`;
  for( let nTry = 0; nTry < 32; nTry++ ){
    const sNonce = crypto.randomBytes( 16 ).toString( "hex" );
    const sId = crypto.createHash( "sha256" ).update(
      `${aGroup.sPath}:${sCreationLocation}:${sNonce}`, "utf8"
    ).digest( "hex" ).slice( 0, 8 );
    if( !asUsed.has( sId )){ return sId; }
  }
  throw new Error(
    "unable to generate a unique implementation-group identity"
  );
};

const fvsPreflightImplementationIdentity = ( aModel, bMigrate ) => {
  const aConfig = aModel.aFiles?.aConfig || {};
  const vaBad = ( aModel.aLines.vaImplementationIdentityBad || [])
    .filter(( aEntry ) => {
      if( aEntry.sProblem ===
        "implementation group has no persistent #im- identity marker"
      ){
        return !bMigrate && aConfig.nImplementationIdentityVersion !== 1;
      }
      if( aEntry.sProblem ===
        "implementation-group identity is a placeholder; run concord remap"
      ){
        return false;
      }
      return true;
    });
  if( vaBad.length > 0 ){
    throw new Error(
      "implementation identities need repair before remap: "
      + vaBad.slice( 0, 12 ).map(( aEntry ) => (
        aEntry.sPath + ":" + aEntry.nLine + " " + aEntry.sProblem
      )).join( "; " )
    );
  }
};

const faConfigIdentityMigration = ( reader, bMigrate ) => {
  if( !bMigrate || reader.aConfig.nImplementationIdentityVersion === 1 ){
    return null;
  }
  const sText = reader.fsTextAt( "concord.json" );
  let aConfig;
  try {
    aConfig = sText === null ? null : JSON.parse( sText );
  }
  catch {}
  if( !aConfig || typeof aConfig !== "object" || Array.isArray( aConfig )){
    throw new Error( "concord.json is not a JSON object" );
  }
  if( Object.hasOwn( aConfig, "implementation_identity_version" )){
    const sNew = sText.replace(
      /("implementation_identity_version"\s*:\s*)\d+/, "$1" + "1"
    );
    if( sNew === sText ){
      throw new Error( "concord.json has an invalid implementation identity version" );
    }
    return { sText, sNew };
  }
  const nClose = sText.lastIndexOf( "}" );
  const sBefore = sText.slice( 0, nClose ).trimEnd();
  const sComma = sBefore.endsWith( "{" ) ? "" : ",";
  return { sText, sNew: sText.slice( 0, nClose ).trimEnd() + sComma
    + "\n  \"implementation_identity_version\": 1\n"
    + sText.slice( nClose ) };
};

const fvsLineImplementationIdentity = (
  reader, aModel, bMigrate = false
) => {
  const vaGroup = ( aModel.aLines.vaImplementationGroup || [])
    .filter(( aGroup ) => !aGroup.vaRef?.every(( aRef ) => aRef.bTest ));
  fvsPreflightImplementationIdentity( aModel, bMigrate );
  const aConfigMigration = faConfigIdentityMigration( reader, bMigrate );
  const asUsed = new Set(
    vaGroup.map(( aGroup ) => aGroup.sId ).filter( Boolean )
  );
  const vaEdit = [];
  vaGroup.forEach(( aGroup ) => {
    const aMarker = aGroup.aMarker;
    const bPlaceholder = aMarker?.bPlaceholder === true;
    const bMissing = aMarker === null;
    const bVersioned = reader.aConfig.nImplementationIdentityVersion === 1;
    if( !bPlaceholder && !( bMigrate && bMissing )
      && !( bVersioned && bMissing )
    ){ return; }
    const sId = bMigrate && bMissing
      ? fsLegacyImplementationIdentity( aGroup )
      : fsNewImplementationIdentity( aGroup, asUsed );
    if( asUsed.has( sId )){
      throw new Error( "implementation identity collision for "
        + aGroup.sPath + ":" + aGroup.nLastLine );
    }
    asUsed.add( sId );
    let nLine = aMarker?.nLine || aGroup.nLastLine + 1;
    if( aMarker === null ){
      const vsLine = aGroup.aFile.sText.split( "\n" );
      const reTrailingDirective = aGroup.bSide
        ? /^\s*@(?:tested-by|checks|follows)\b/
        : new RegExp(
          "^(?:\\s*//|\\s*#|\\s*/\\*|\\s*<!--)\\s*\\+?@"
          + "(?:tested-by|checks|follows)\\b"
        );
      while( reTrailingDirective.test( vsLine[ nLine - 1 ] || "" )){
        nLine += 1;
      }
    }
    vaEdit.push({ aGroup, sId, bReplace: aMarker !== null, nLine });
  });
  const maEdit = new Map();
  vaEdit.forEach(( aEdit ) => {
    const aFile = aEdit.aGroup.aFile;
    const va = maEdit.get( aFile ) || [];
    va.push( aEdit );
    maEdit.set( aFile, va );
  });
  const vaFileEdit = Array.from( maEdit, ([ aFile, va ]) => {
    const vsLine = aFile.sText.split( "\n" );
    const vnLineMap = aFile.vnLineMap?.slice();
    va.sort(( aA, aB ) => aB.nLine - aA.nLine ).forEach(( aEdit ) => {
      const sDirective = vsLine[ aEdit.aGroup.nLastLine - 1 ] || "";
      aEdit.sMarker = fsImplementationIdentityComment(
        sDirective, aEdit.sId, Boolean( aFile.bSide )
      );
      if( aEdit.bReplace ){
        vsLine[ aEdit.nLine - 1 ] = aEdit.sMarker;
      }
      else{
        vsLine.splice( aEdit.nLine - 1, 0, aEdit.sMarker );
        if( vnLineMap ){ vnLineMap.splice( aEdit.nLine - 1, 0, null ); }
      }
    });
    return { aFile, sNew: vsLine.join( "\n" ), vnLineMap };
  });
  vaFileEdit.forEach(({ aFile, sNew, vnLineMap }) => {
    if( aFile.bSide ){
      reader.fWriteText( aFile.sPathSidecar, reader.fsDiffForOverlay(
        aFile.sTextTarget, aFile.sPath, sNew, vnLineMap
      ));
    }
    else{
      reader.fWriteText( aFile.sPath, sNew );
    }
  });
  if( aConfigMigration?.sNew !== aConfigMigration?.sText ){
    reader.fWriteText( "concord.json", aConfigMigration.sNew );
  }
  return vaEdit.map(( aEdit ) => (
    aEdit.aGroup.sPath + ":" + aEdit.nLine + "  #im-" + aEdit.sId + "\n"
  ));
};

module.exports = {
  fvsPreflightImplementationIdentity,
  fvsLineImplementationIdentity
};
