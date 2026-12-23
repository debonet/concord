"use strict";

const path = require( "path" );
const { fsKindForTarget, reTargetSlug } = require(
  "../../artifact-model/scripts/artifact-target-syntax.js"
);
const { fsNormal, fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fsHashForBytes } = require( "../../artifact-model/scripts/artifact-byte-identity.js" );
const { fnLevelHeading, fsSlugForHeading } = require(
  "../../artifact-model/scripts/artifact-markdown-structure.js"
);
const {
  faLineForId, fsReasonForTargetFound, fsPathClean, fbCodeTarget,
  fvaTargetForModel
} = require( "./artifact-target-resolution.js" );

const fsTextForSlug = ( aModel, sTarget ) => {
  const vsGroup = sTarget.match( reTargetSlug );
  const aSpec = aModel.vaSpecParsed.find(( aSpecParsed ) => (
    aSpecParsed.sPath === vsGroup[ 1 ]
  ));
  const fbHeading = ( n ) => aSpec.vsKind[ n ] === "heading";
  const nHeading = aSpec.vsLine.findIndex(( sLine, n ) => (
    fbHeading( n ) && fsSlugForHeading( sLine ) === vsGroup[ 2 ]
  ));
  const nLevel = fnLevelHeading( aSpec.vsLine[ nHeading ]);
  const nEnd = aSpec.vsLine.findIndex(( sLine, n ) => (
    n > nHeading && fbHeading( n ) && fnLevelHeading( sLine ) <= nLevel
  ));
  return aSpec.vsLine.slice( nHeading, nEnd < 0 ? undefined : nEnd )
    .join( "\n" );
};

const fsNormalForFile = ( aEnv, sPath, sText ) => {
  const fNormal = aEnv.fsNormalForFile || aEnv.aFiles.fsNormalForFile;
  return typeof fNormal === "function"
    ? fNormal( sPath, sText ) : fsNormal( sText );
};

// @implements s-a4iq36
// @implements s-2h9x5f
// @implements s-zqlnzb
// @implements s-tud3vh
// @implements s-h9tc2m
// @implements s-wp3dpp
// #im-7a432462
// @tested-by #ut-q3h7ka
// @tested-by #ut-vne3qe
// @tested-by #ut-uy4l4m
// @tested-by #ut-9x5e2u
// @tested-by #ut-qc7n21
class TargetHasher {
  constructor( aModel, aEnv ){
    this.aModel = aModel;
    this.aEnv = aEnv;
    this.fvaTargetForModel = aEnv.fvaTargetForModel || fvaTargetForModel;
    this.asHashForKey = new Map();
    this.vaTarget = undefined;
  }

  fsMemo( sKey, fsHash ){
    if( !this.asHashForKey.has( sKey )){
      this.asHashForKey.set( sKey, fsHash());
    }
    return this.asHashForKey.get( sKey );
  }

  fsHash( sTarget ){
    return this.fsMemo( "target " + sTarget, () => this.fsHashFresh( sTarget ));
  }

  fsHashFresh( sTarget ){
    const sKind = fsKindForTarget( sTarget );
    const bInSpec = this.aEnv.aFiles.fbPathInSpec === undefined
      ? !fbCodeTarget( sTarget )
      : this.aEnv.aFiles.fbPathInSpec( sTarget );
    if( sKind === "path" && !bInSpec ){
      return this.aEnv.aFiles.fsKind( sTarget ) === "file"
        ? this.fsHashForFile( fsPathClean( sTarget ))
        : this.aEnv.aFiles.fsKind( sTarget ) === "dir"
          ? this.fsHashForDir( fsPathClean( sTarget ))
          : null;
    }
    if( this.vaTarget === undefined ){
      this.vaTarget = this.fvaTargetForModel( this.aModel, this.aEnv );
    }
    const aResolved = this.vaTarget
      .find(( aTarget ) => aTarget.sTarget === sTarget );
    if(
      sKind === null
      || ( aResolved === undefined
        ? fsReasonForTargetFound( this.aModel, this.aEnv, sTarget )
        : aResolved.sReason ) !== null
    ){
      return null;
    }
    if( sKind === "id" ){
      return faLineForId( this.aModel, sTarget ).aLine.sHash;
    }
    if( sKind === "slug" ){
      return fsHashForText( fsNormal( fsTextForSlug( this.aModel, sTarget )));
    }
    return this.aEnv.aFiles.fsKind( sTarget ) === "file"
      ? this.fsHashForFile( fsPathClean( sTarget ))
      : this.fsHashForDir( fsPathClean( sTarget ));
  }

  fsHashForFile( sPath ){
    return this.fsMemo( "file " + sPath, () => {
      const aSide = ( this.aModel.vaCode || [] ).find(( aFile ) => (
        aFile.bSide && aFile.sPath === sPath
      ));
      return aSide === undefined
        ? fsHashForText( fsNormalForFile(
          this.aEnv, sPath, this.aEnv.aFiles.fsTextAt( sPath )
        ))
        : fsHashForBytes( this.aEnv.aFiles.fyBytesAt( sPath ));
    });
  }

  fsHashForCheckTarget( sPath, sId ){
    return this.fsMemo( "check target " + sPath + " " + sId, () => {
      const aFile = ( this.aModel.vaCode || []).find(( aEntry ) => (
        aEntry.sPath === sPath
      ));
      if( aFile === undefined ){ return null;}
      const vaCheckRef = this.aModel.vaCodeRef
        .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
          && aRef.sId === sId && ( aRef.sPathCode || aRef.sPath ) === sPath );
      if( aFile.bSide && vaCheckRef.every(( aRef ) => aRef.bFileWide )){
        return this.fsHashForFile( sPath );
      }
      const vaRange = vaCheckRef
        .map(( aRef ) => [ aRef.nSourceStartLine, aRef.nSourceEndLine ])
        .sort(( aA, aB ) => aA[ 0 ] - aB[ 0 ]);
      if( vaRange.length === 0 ){ return null;}
      const vaMerged = [];
      vaRange.forEach(([ nStart, nEnd ]) => {
        const aLast = vaMerged[ vaMerged.length - 1 ];
        if( aLast !== undefined && nStart <= aLast[ 1 ] ){
          aLast[ 1 ] = Math.max( aLast[ 1 ], nEnd );
        }
        else { vaMerged.push([ nStart, nEnd ]);}
      });
      const sSource = aFile.bSide ? aFile.sTextTarget : aFile.sText;
      const vsLine = sSource.split( "\n" );
      const sNormalized = vaMerged.map(([ nStart, nEnd ]) => (
        fsNormalForFile(
          this.aEnv,
          sPath,
          vsLine.slice( nStart - 1, nEnd - 1 ).join( "\n" )
        )
      )).join( "" );
      return fsHashForText( sNormalized );
    });
  }

  fsHashForDir( sDir ){
    return fsHashForText( this.aEnv.aFiles.fvsPathFile( sDir )
      .map(( sPath ) => (
        path.posix.relative( sDir, sPath ) + " " + this.fsHashForFile( sPath )
      ))
      .join( "\n" ));
  }
}

module.exports = { TargetHasher };
