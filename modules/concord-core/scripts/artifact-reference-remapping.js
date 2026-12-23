"use strict";

const { fsRefRetyped } = require( "./specification-remapping.js" );
const { faLineForId } = require( "../../project-index/scripts/artifact-target-resolution.js" );

// @implements s-kfjm7a
// #im-972a73c9
// @tested-by #ut-hevg65
const fsCodeTextRetyped = ( sText, vaRef ) => sText.split( "\n" )
  .map(( sLine, n ) => vaRef
    .filter(( aRef ) => aRef.nLine === n + 1 )
    .reduce(( sAcc, aRef ) => {
      const sTarget = ( aRef.sTarget
        + ( aRef.sStamp ? "@" + aRef.sStamp : "" )
      ).replace( /[.*+?^${}()|[\]\\]/g, "\\$&" );
      return sAcc.replace(
        new RegExp( "(@" + aRef.sKind + "\\s+)" + sTarget ),
        "$1" + fsRefRetyped( aRef )
      );
    }, sLine ))
  .join( "\n" );

// @implements s-5nwcid
// @implements s-smwwmb
// @implements s-bnd063
// #im-3c3de5ed
// @tested-by #ut-wqyq1g
const fsRewritten = ( sPath, nLine, sIdOld, sIdNew ) => (
  sPath + ":" + nLine + "  " + sIdOld + " -> " + sIdNew + "\n"
);

// @implements s-5nwcid
// @implements s-u2f7n7
// @implements s-k3y8d5
// @implements s-t6k1p9
// @implements s-q3m7a2
// #im-1a19ae0a
// @tested-by #ut-y9lmt2
// @tested-by #it-btgnda
// @tested-by #ut-n6x2q9
// @tested-by #ut-vb82dn
const fvaCodeReferenceRetyped = ( aModel, aFile, maLegacyTarget ) => {
  const sPath = aFile.bSide ? aFile.sPathCode || aFile.sPath : aFile.sPath;
  return ( aModel.vaCodeRef || [])
    .filter(( aRef ) => ( aRef.sPathCode || aRef.sPath ) === sPath )
    .filter(( aRef ) => aRef.bWell && (
      [ "implements", "checks" ].includes( aRef.sKind )
      || ( aRef.sKind === "implements" && aRef.sTarget.startsWith( "s-" )
        && aRef.sStamp !== "" )
      || ( aRef.sKind === "tested-by"
        && maLegacyTarget.has( aRef.sTarget ))
    ))
    .map(( aRef ) => ({
      ...aRef,
      sIdRetyped: aRef.sKind === "tested-by"
        ? maLegacyTarget.get( aRef.sTarget )
        : faLineForId( aModel, aRef.sTarget ).sIdRetyped
          || ( aRef.sKind === "implements"
            && aRef.sTarget.startsWith( "s-" ) && aRef.sStamp !== ""
            ? aRef.sTarget : null )
    }))
    .filter(( aRef ) => aRef.sIdRetyped !== null );
};

const fvsLineAssignCode = ( reader, aModel, maLegacyTarget ) => {
  const aRead = reader.faFilesRead();
  return aRead.vaCiter
    .slice()
    .sort(( aA, aB ) => (
      ( aA.bSide ? aA.sPathSidecar : aA.sPath ).localeCompare(
        aB.bSide ? aB.sPathSidecar : aB.sPath
      )
    ))
    .flatMap(( aFile ) => {
      const vaRef = fvaCodeReferenceRetyped(
        aModel, aFile, maLegacyTarget
      );
      if( vaRef.length === 0 ){ return []; }
      const sPath = aFile.bSide ? aFile.sPathSidecar : aFile.sPath;
      reader.fWriteText( sPath, fsCodeTextRetyped(
        aFile.bSide ? aFile.sTextSidecar : aFile.sText, vaRef
      ));
      return vaRef.map(( aRef ) => fsRewritten(
        aRef.sPath, aRef.nLine, aRef.sTarget, aRef.sIdRetyped
      ));
    });
};

module.exports = {
  fvsLineAssignCode
};
