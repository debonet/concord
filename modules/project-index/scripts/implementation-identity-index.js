"use strict";

const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

const { faImplementationIdentityLine } = require(
  "./implementation-identity-syntax.js"
);

// @implements s-bnd022
// @implements s-e86s05
// #im-ded5b9e3
// @tested-by #it-m4rgmc
// @tested-by #it-ka2nqk
// @tested-by #ut-ys5436
// @tested-by #ut-9w8xq1
const fsImplementationGroupKey = ( aRef ) => JSON.stringify([
  aRef.sPathCode || aRef.sPath,
  aRef.nRegionStart, aRef.nRegionEnd, aRef.nIndent,
  Boolean( aRef.bFileWide )
]);

const fasCommentOffsetForFile = ( aFile, faLanguageForPath ) => {
  if( aFile.bSide ){ return null; }
  const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
  if( !aLanguage || typeof aLanguage.ftComments !== "function"
    || aLanguage.sName === "html"
  ){ return null; }
  const [ anLine, vnBlock ] = aLanguage.ftComments( aFile );
  return new Set([ ...anLine, ...vnBlock ]);
};

// @implements s-8eb954
// @implements s-83jz6m
// @implements s-1829aw
// @implements s-bnd066
// #im-4745604c
// @tested-by #it-z3g9rr
// @tested-by #it-mv8wav
// @tested-by #ut-agp6df
// @tested-by #ut-kzi1gw
const faImplementationIdentityState = ( vaCode, vaCodeRef, aConfig = {}) => {
  if( typeof aConfig.faLanguageForPath !== "function" ){
    throw new TypeError( "faLanguageForPath is required" );
  }
  const bPersistentIdentityRequired = (
    aConfig.nImplementationIdentityVersion === 1
  );
  const maFile = new Map( vaCode.map(( aFile ) => [ aFile.sPath, aFile ]));
  const maGroup = new Map();
  vaCodeRef.filter(( aRef ) => aRef.sKind === "implements").forEach(( aRef ) => {
    const sKey = fsImplementationGroupKey( aRef );
    const aGroup = maGroup.get( sKey ) || {
      sKey, sPath: aRef.sPathCode || aRef.sPath,
      sPathReport: aRef.sPath, bSide: Boolean( aRef.nRegionLine ),
      nIndent: aRef.nIndent, bFileWide: Boolean( aRef.bFileWide ),
      nLastLine: 0, vaRef: [], sId: null, aMarker: null
    };
    aGroup.nLastLine = Math.max(
      aGroup.nLastLine, aRef.nRegionLine || aRef.nLine
    );
    aGroup.vaRef.push( aRef );
    maGroup.set( sKey, aGroup );
  });
  const vaMarker = [];
  const vaProblem = [];
  for( const aFile of vaCode ){
    const vsLine = aFile.sText.split( "\n" );
    const vnLineStart = fvnLineStart( vsLine );
    const asCommentOffset = fasCommentOffsetForFile(
      aFile, aConfig.faLanguageForPath
    );
    vsLine.forEach(( sLine, n ) => {
      if( !sLine.includes( "#im-" )){ return;}
      if( asCommentOffset !== null ){
        const nIndent = sLine.search( /\S/ );
        const nCommentOffset = nIndent < 0 ? -1
          : vnLineStart[ n ] + nIndent;
        if( !asCommentOffset.has( nCommentOffset )){ return;}
      }
      const aMarker = faImplementationIdentityLine( sLine, aFile.bSide );
      if( aMarker === null ){
        if( /^\s*(?:\/\/+|#|\/\*|<!--).*#im-/.test( sLine )){
          vaProblem.push({ sPath: aFile.sPathSidecar || aFile.sPath,
            nLine: n + 1, sProblem: "malformed implementation-group identity marker" });
        }
        return;
      }
      vaMarker.push({ ...aMarker, aFile, nLine: n + 1, bUsed: false });
    });
  }
  maGroup.forEach(( aGroup ) => {
    const aFile = maFile.get( aGroup.sPath );
    aGroup.aFile = aFile;
    let nMarkerLine = aGroup.nLastLine + 1;
    const vsSourceLine = aFile?.sText.split( "\n" ) || [];
    const reTrailingDirective = aGroup.bSide
      ? /^\s*@(?:tested-by|checks|follows)\b/
      : /^(?:\s*\/\/|\s*#|\s*\/\*|\s*<!--)\s*\+?@(?:tested-by|checks|follows)\b/;
    while( reTrailingDirective.test( vsSourceLine[ nMarkerLine - 1 ] || "" )){
      nMarkerLine += 1;
    }
    const aMarker = vaMarker.find(( aEntry ) => (
      aEntry.aFile.sPath === aFile?.sPath && aEntry.nLine === nMarkerLine
    ));
    if( aMarker === undefined ){
      if( bPersistentIdentityRequired ){
        vaProblem.push({ sPath: aGroup.sPathReport, nLine: aGroup.nLastLine,
          sProblem: "implementation group has no persistent #im- identity marker" });
      }
      return;
    }
    if( aMarker.nIndent !== aGroup.nIndent ){
      vaProblem.push({ sPath: aGroup.sPathReport, nLine: nMarkerLine,
        sProblem: "implementation-group identity marker has the wrong indentation" });
      return;
    }
    aMarker.bUsed = true;
    aGroup.aMarker = aMarker;
    if( aMarker.bMalformed ){
      vaProblem.push({ sPath: aGroup.sPathReport, nLine: nMarkerLine,
        sProblem: "malformed implementation-group identity marker" });
      return;
    }
    if( aMarker.bPlaceholder ){
      vaProblem.push({ sPath: aGroup.sPathReport, nLine: nMarkerLine,
        sProblem: "implementation-group identity is a placeholder; run concord remap" });
      return;
    }
    aGroup.sId = aMarker.sId;
  });
  vaMarker.filter(( aMarker ) => !aMarker.bUsed).forEach(( aMarker ) => (
    vaProblem.push({ sPath: aMarker.aFile.sPathSidecar || aMarker.aFile.sPath,
      nLine: aMarker.nLine,
      sProblem: "implementation-group identity marker is not attached to exactly one @implements group" })
  ));
  const maId = new Map();
  maGroup.forEach(( aGroup ) => {
    if( aGroup.sId === null ){ return; }
    const va = maId.get( aGroup.sId ) || [];
    va.push( aGroup ); maId.set( aGroup.sId, va );
  });
  maId.forEach(( vaGroupWithId, sId ) => {
    if( vaGroupWithId.length < 2 ){ return; }
    vaGroupWithId.forEach(( aGroup ) => vaProblem.push({
      sPath: aGroup.sPathReport, nLine: aGroup.aMarker.nLine,
      sProblem: "duplicate implementation-group identity #im-" + sId
    }));
  });
  const maGroupId = new Map( Array.from( maGroup.values()).map(( aGroup ) => (
    [ aGroup.sKey, aGroup.sId ]
  )));
  const vaRefWithId = vaCodeRef.map(( aRef ) => aRef.sKind !== "implements"
    ? aRef : ({ ...aRef,
      sImplementationId: maGroupId.get( fsImplementationGroupKey( aRef )) || null
    }));
  return {
    vaImplementationIdentityBad: vaProblem,
    vaImplementationGroup: Array.from( maGroup.values()),
    vaCodeRef: vaRefWithId
  };
};

module.exports = {
  faImplementationIdentityState, fsImplementationGroupKey
};
