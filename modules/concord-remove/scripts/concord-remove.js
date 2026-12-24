"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faLookupIndex } = require( "../../concord-core/scripts/tag-retrieval-cache.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSpanForEntry, faPathForMove, faProjectedIntegrity,
  fzAtomicReplace, faOriginalFiles, fsRestoreFiles } = require( "../../concord-core/scripts/concord-move.js" );
const { fInvalidateCachedFiles } = require( "../../project-index/scripts/parse-cache.js" );
const { faAddDirty } = require( "../../concord-core/scripts/dirty-worklist.js" );

// @implements s-rm0001
// @implements s-rm0002
// @implements s-rm0003
// @implements s-rm0004
// @implements s-rm0005
// @implements s-rm0006
// @implements s-rm0009
// @implements s-ne9m4v
// @tested-by #ut-a1b2c3
// @tested-by #ut-d4e5f6
// @tested-by #ut-g7h8j9
// @tested-by #ut-z7p0r3
// @tested-by #ut-r8c2v6
// @tested-by #ut-r9c3w7
// @tested-by #ut-7s8j3m
// @tested-by #ut-8t9k4n
// @tested-by #ut-z8p1s4
// @tested-by #ut-z9p2s5
// @tested-by #it-k2m3n4
// #im-56cea5ce
const sUsage = "usage: concord remove <tag> [<tag> ...]\n";
const reTag = /^#(?:(?:m|s|g|i|p|d)-[a-z0-9]{6}|im-[a-f0-9]{8}|(?:ut|it)-[a-z0-9]{6})$/;
const fsTag = ( sId ) => typeof sId === "string" && sId.length > 0
  ? ( sId.startsWith( "#" ) ? sId : "#" + sId ) : null;

const faTags = ( vsArg ) => {
  if( vsArg.length === 0 ){
    return { vsTag: [], sProblem: "at least one tag is required" };
  }
  const vsTag = [];
  const asSeen = new Set();
  for( const sArg of vsArg ){
    if( !reTag.test( sArg )){
      return { vsTag: [], sProblem: `malformed tag argument: ${sArg}` };
    }
    if( asSeen.has( sArg )){
      return { vsTag: [], sProblem: `duplicate tag: ${sArg}` };
    }
    asSeen.add( sArg ); vsTag.push( sArg );
  }
  return { vsTag, sProblem: null };
};

const fvaInboundReferences = ( aModel ) => {
  const vaReference = [];
  const fAdd = ( sTargetRaw, sSourceRaw, sPath, nLine, sKind ) => {
    const sTarget = fsTag( sTargetRaw );
    if( sTarget === null ){ return;}
    vaReference.push({
      sTarget, sSource: fsTag( sSourceRaw ),
      sPath: sPath || "<unknown>", nLine: Number.isInteger( nLine ) ? nLine : null,
      sKind
    });
  };
  const aRoots = aModel.aRootRefs || {};
  ( aRoots.vaList || []).forEach(( aList ) => {
    ( aList.vaRef || []).forEach(( aRef ) => fAdd(
      aRef.sRef || aRef.sId || aRef.aTarget?.sId,
      aList.aMarker?.sId, aList.aMarker?.sPath, aList.aMarker?.nLine,
      "specification root"
    ));
  });
  ( aRoots.vaInclusion || []).forEach(( aRef ) => fAdd(
    aRef.aTarget?.sId || aRef.sId,
    aRef.aMarker?.sId, aRef.aMarker?.sPath, aRef.aMarker?.nLine,
    "specification inclusion"
  ));

  const aLines = aModel.aLines || {};
  ( aLines.vaTarget || []).forEach(( aRef ) => fAdd(
    aRef.sTarget, aRef.aMarker?.sId, aRef.sPath, aRef.nLine,
    "pointer"
  ));
  ( aLines.vaCodeRef || []).forEach(( aRef ) => fAdd(
    aRef.sTarget,
    aRef.sImplementationId ? `im-${aRef.sImplementationId}` : null,
    aRef.sPath, aRef.nLine, aRef.sKind || "code relationship"
  ));
  ( aLines.vaFollows || []).forEach(( aRef ) => fAdd(
    aRef.sId, null, aRef.sPath, aRef.nLine, "guidance reference"
  ));
  ( aLines.vaCheck || []).forEach(( aRef ) => fAdd(
    aRef.sId || aRef.sTarget,
    aRef.sImplementationId ? `im-${aRef.sImplementationId}` : null,
    aRef.sPath, aRef.nLine, "interactive-check relationship"
  ));
  ( aModel.vaLinkAny || []).forEach(( aRef ) => {
    const vaCall = ( aModel.vaCallTest || []).filter(( aCall ) => (
      aCall.sPath === aRef.sPath && aCall.sUnitId
        && aCall.nFirstLine <= aRef.nSourceEndLine
        && aCall.nLastLine >= aRef.nSourceStartLine
    ));
    if( vaCall.length === 0 ){
      fAdd( aRef.sId, null, aRef.sPath, aRef.nLine,
        aRef.bGuard ? "test guard" : "test proof" );
    } else {
      vaCall.forEach(( aCall ) => fAdd(
        aRef.sId, aCall.sUnitId, aRef.sPath, aRef.nLine,
        aRef.bGuard ? "test guard" : "test proof"
      ));
    }
  });
  ( aModel.vaSupersession || []).forEach(( aRef ) => fAdd(
    aRef.sNew, aRef.sOld, aRef.sPath, aRef.nLine, "motive supersession"
  ));
  // Definition terms are referenced as prose rather than tag links. Keep those
  // uses visible to removal so deleting a live definition cannot silently
  // leave its documented uses behind.
  ( aLines.vaDefinition || []).forEach(( aDefinition ) => {
    const sTarget = fsTag( aDefinition.aMarker?.sId );
    ( aDefinition.vaUse || []).forEach(( aUse ) => {
      fAdd( sTarget, null, aUse.sPath, aUse.nLine, "definition use" );
    });
  });
  const asSeen = new Set();
  return vaReference.filter(( aRef ) => {
    const sKey = JSON.stringify( aRef );
    if( asSeen.has( sKey )){ return false;}
    asSeen.add( sKey ); return true;
  }).sort(( aA, aB ) => aA.sTarget.localeCompare( aB.sTarget )
    || aA.sPath.localeCompare( aB.sPath )
    || ( aA.nLine || 0 ) - ( aB.nLine || 0 ));
};

const fvaBlockingReferences = ( vaReference, asRemove ) => (
  vaReference.filter(( aRef ) => asRemove.has( aRef.sTarget )
    && ( aRef.sSource === null || !asRemove.has( aRef.sSource )))
);

const fzMain = ( vsArg, sRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage ); return 0;
  }
  const aParsed = faTags( vsArg );
  if( aParsed.sProblem !== null ){
    fWriteErr( sUsage + `concord remove: ${aParsed.sProblem}\n` ); return 2;
  }
  const fLookup = aDeps.faLookupIndex || faLookupIndex;
  const { aCache, sProblem } = fLookup(
    sRoot, aDeps.faContextModel || faContextModel, aDeps.faTreeData
  );
  if( sProblem !== null || aCache === null ){
    fWriteErr( `concord remove: ${sProblem || "unable to read the project index"}\n` );
    return 1;
  }
  const asRemove = new Set( aParsed.vsTag );
  const maById = new Map( aCache.vaById );
  const vaRemove = [];
  for( const sTag of aParsed.vsTag ){
    const vaEntry = maById.get( sTag ) || [];
    if( vaEntry.length !== 1 ){
      fWriteErr( `concord remove: ${sTag} ${vaEntry.length === 0
        ? "does not resolve" : "is ambiguous"}\n` ); return 1;
    }
    const aSpan = faSpanForEntry( vaEntry[ 0 ], sRoot );
    if( aSpan.sProblem ){
      fWriteErr( `concord remove: ${sTag}: ${aSpan.sProblem}\n` ); return 1;
    }
    vaRemove.push({ ...aSpan, sTag });
  }

  const fModel = aDeps.faContextModel || faContextModel;
  const aProject = fModel( sRoot );
  if( aProject.sProblem !== null ){
    fWriteErr( `concord remove: ${aProject.sProblem}\n` ); return 1;
  }
  const vaBlocked = fvaBlockingReferences(
    fvaInboundReferences( aProject.aModel ), asRemove
  );
  if( vaBlocked.length > 0 ){
    fWriteErr( vaBlocked.map(( aRef ) => (
      `concord remove: ${aRef.sTarget} is still referenced by `
      + `${aRef.sSource || aRef.sPath} (${aRef.sKind}) at ${aRef.sPath}`
      + ( aRef.nLine === null ? "" : `:L${aRef.nLine}` ) + "\n"
    )).join( "" ));
    fWriteErr( "concord remove: detach or retarget these relationships, then retry\n" );
    return 1;
  }

  const maSource = new Map();
  vaRemove.forEach(( aRemove ) => {
    const va = maSource.get( aRemove.sPath ) || [];
    va.push( aRemove ); maSource.set( aRemove.sPath, va );
  });
  const maOutput = new Map();
  for( const [ sPath, vaSpan ] of maSource ){
    vaSpan.sort(( aA, aB ) => aA.nStart - aB.nStart );
    for( let n = 1; n < vaSpan.length; n++ ){
      if( vaSpan[ n ].nStart < vaSpan[ n - 1 ].nEnd ){
        fWriteErr( `concord remove: overlapping spans for ${vaSpan[n - 1].sTag}`
          + ` and ${vaSpan[n].sTag} in ${sPath}\n` ); return 1;
      }
    }
    let aOutput = Buffer.from( vaSpan[ 0 ].aBuffer );
    vaSpan.slice().reverse().forEach(( aSpan ) => {
      aOutput = Buffer.concat([
        aOutput.subarray( 0, aSpan.nStart ), aOutput.subarray( aSpan.nEnd )
      ]);
    });
    maOutput.set( vaSpan[ 0 ].sPath, aOutput );
  }

  const fIntegrity = aDeps.faProjectedIntegrity || faProjectedIntegrity;
  const aIntegrity = fIntegrity( sRoot, maOutput, aCache, [], {
    ...aDeps, asRemoveTag: asRemove
  });
  if( aIntegrity.sProblem !== null ){
    fWriteErr( `concord remove: batch was not applied: ${aIntegrity.sProblem}\n` );
    return 1;
  }
  const maOriginal = ( aDeps.faOriginalFiles || faOriginalFiles )( maOutput );
  const aWrite = ( aDeps.fzAtomicReplace || fzAtomicReplace )( maOutput );
  if( aWrite.sProblem !== null ){
    fWriteErr( `concord remove: batch was not applied: ${aWrite.sProblem}\n` );
    return 1;
  }
  try{
    ( aDeps.fInvalidateCachedFiles || fInvalidateCachedFiles )(
      sRoot, Array.from( maOutput.keys()).map(( sPath ) => path.relative( sRoot, sPath ))
    );
    const aDirty = ( aDeps.faAddDirty || faAddDirty )( sRoot, {
      vaPath: Array.from( maOutput.keys()).map(( sPath ) => path.relative( sRoot, sPath )),
      vaTag: vaRemove.map(( aItem ) => aItem.sTag)
    });
    if( aDirty.sProblem ){
      const sRestoreProblem = ( aDeps.fsRestoreFiles || fsRestoreFiles )( maOriginal );
      fWriteErr( `concord remove: files removed but dirty worklist update failed: ${aDirty.sProblem}\n` );
      if( sRestoreProblem ){
        fWriteErr( `concord remove: rollback failed: ${sRestoreProblem}\n` );
      }
      return 1;
    }
  } catch( xError ){
    const sRestoreProblem = ( aDeps.fsRestoreFiles || fsRestoreFiles )( maOriginal );
    fWriteErr( `concord remove: files removed but cache update failed: ${xError.message}\n` );
    if( sRestoreProblem ){
      fWriteErr( `concord remove: rollback failed: ${sRestoreProblem}\n` );
    }
    return 1;
  }
  fWrite( vaRemove.map(( aItem ) => (
    `${aItem.sTag} ${aItem.sPathRelative}:L${aItem.nSourceLine}`
      + `-L${aItem.nSourceEndLine} removed\n`
  )).join( "" ));
  return 0;
};

module.exports = { fzMain, faTags, fvaInboundReferences,
  fvaBlockingReferences, sUsage };
