"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faLookupIndex } = require( "./tag-retrieval-cache.js" );
const { faSpanForEntry, faPathForMove, faProjectedIntegrity,
  fzAtomicReplace, faOriginalFiles, fsRestoreFiles } = require( "./concord-move.js" );
const { fInvalidateCachedFiles } = require( "../../project-index/scripts/parse-cache.js" );
const { faAddDirty } = require( "./dirty-worklist.js" );

const sUsage = "usage: concord set <tag> <file> <string>\n";
const reTag = /^#(?:(?:m|s|g|i|p|d)-[a-z0-9]{6}|im-[a-f0-9]{8}|(?:ut|it)-[a-z0-9]{6})$/u;
const faKind = ( sTag ) => sTag.startsWith( "#im-" ) ? "implementation"
  : sTag.startsWith( "#ut-" ) || sTag.startsWith( "#it-" ) ? "test"
    : sTag.startsWith( "#p-" ) ? "pointer" : "marker";

// @implements s-r3q8vm
// @implements s-k8n2dx
// @implements s-v4c7mt
// @implements s-b9x5qa
// @implements s-u6h3pw
// @implements s-f2m7kc
// @implements s-c7d4nx
// @implements s-p6w2hr
// @implements s-y3k8vd
// @implements s-e8r5jq
// @implements s-p9n2cw
// #im-1fa2b60d
// @tested-by #ut-9n4v2c
// @tested-by #ut-8v3c1q
// @tested-by #ut-v4c9mx
// @tested-by #ut-j6w2qp
// @tested-by #ut-x3c8vd
// @tested-by #ut-p9h4ks
// @tested-by #ut-b2m7rn
// @tested-by #ut-r8n3wm
// @tested-by #ut-v8c4y2
const fzMain = ( vsArg, sRoot, fWrite, fWriteErr = fWrite, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage ); return 0;
  }
  if( vsArg.length !== 3 || !reTag.test( vsArg[ 0 ] ) ){
    fWriteErr( sUsage ); return 2;
  }
  const [ sTag, sRelative, sPayloadText ] = vsArg;
  const aDestination = faPathForMove( sRoot, sRelative );
  if( aDestination.sProblem ){
    fWriteErr( `concord set: ${sRelative}: ${aDestination.sProblem}\n` ); return 1;
  }
  const { aCache, sProblem } = ( aDeps.faLookupIndex || faLookupIndex )(
    sRoot, aDeps.faContextModel, aDeps.faTreeData
  );
  if( sProblem || !aCache ){
    fWriteErr( `concord set: ${sProblem || "unable to read project index"}\n` ); return 1;
  }
  const vaEntry = new Map( aCache.vaById ).get( sTag ) || [];
  if( vaEntry.length > 1 ){
    fWriteErr( `concord set: ${sTag} is ambiguous\n` ); return 1;
  }
  const bAdd = vaEntry.length === 0;
  const aSpan = bAdd ? null : ( aDeps.faSpanForEntry || faSpanForEntry )(
    vaEntry[ 0 ], sRoot
  );
  if( aSpan?.sProblem ){
    fWriteErr( `concord set: ${sTag}: ${aSpan.sProblem}\n` ); return 1;
  }
  if( aSpan && aSpan.sPath !== aDestination.sFull ){
    fWriteErr( `concord set: ${sTag} belongs to ${aSpan.sPathRelative}; use concord move\n` );
    return 1;
  }
  let aBefore = Buffer.alloc( 0 );
  if( fs.existsSync( aDestination.sFull )){
    try{ aBefore = fs.readFileSync( aDestination.sFull ); }
    catch( xError ){
      fWriteErr( `concord set: cannot read ${sRelative}: ${xError.message}\n` ); return 1;
    }
  }
  const aPayload = Buffer.from( sPayloadText, "utf8" );
  const reIdentity = new RegExp( sTag.replace( /[.*+?^${}()|[\]\\]/gu, "\\$&" ), "gu" );
  if( Array.from( sPayloadText.matchAll( reIdentity )).length !== 1 ){
    fWriteErr( `concord set: payload must contain ${sTag} exactly once\n` ); return 1;
  }
  let aAfter;
  let nLineBefore = null;
  if( bAdd ){
    const aAppend = aBefore.length === 0 ? aPayload
      : Buffer.concat([ aBefore,
        Buffer.from( aBefore[ aBefore.length - 1 ] === 0x0a ? "\n" : "\n\n" ),
        aPayload ]);
    aAfter = aAppend;
  } else {
    nLineBefore = aSpan.nSourceLine;
    aAfter = Buffer.concat([
      aSpan.aBuffer.subarray( 0, aSpan.nStart ), aPayload,
      aSpan.aBuffer.subarray( aSpan.nEnd )
    ]);
  }
  if( !bAdd && aAfter.equals( aBefore )){
    fWrite( `${sTag} ${sRelative}:L${nLineBefore} unchanged\n` ); return 0;
  }
  const maOutput = new Map([[ aDestination.sFull, aAfter ]]);
  const maSet = new Map([[ sTag, {
    sPath: sRelative,
    sArtifactKind: bAdd ? faKind( sTag ) : vaEntry[ 0 ].sArtifactKind
  } ]]);
  const aIntegrity = ( aDeps.faProjectedIntegrity || faProjectedIntegrity )(
    sRoot, maOutput, aCache, [], { ...aDeps, maSet,
      asAddTag: bAdd ? new Set([ sTag ]) : new Set() }
  );
  if( aIntegrity.sProblem ){
    fWriteErr( `concord set: batch was not applied: ${aIntegrity.sProblem}\n` ); return 1;
  }
  const maOriginal = ( aDeps.faOriginalFiles || faOriginalFiles )( maOutput );
  const aWrite = ( aDeps.fzAtomicReplace || fzAtomicReplace )( maOutput );
  if( aWrite.sProblem ){
    fWriteErr( `concord set: batch was not applied: ${aWrite.sProblem}\n` ); return 1;
  }
  try{
    ( aDeps.fInvalidateCachedFiles || fInvalidateCachedFiles )( sRoot, [ sRelative ] );
    const aDirty = ( aDeps.faAddDirty || faAddDirty )( sRoot, {
      vaPath: [ sRelative ], vaTag: [ sTag ]
    });
    if( aDirty.sProblem ){
      const sRestoreProblem = ( aDeps.fsRestoreFiles || fsRestoreFiles )( maOriginal );
      fWriteErr( `concord set: payload set but dirty worklist update failed: ${aDirty.sProblem}\n` );
      if( sRestoreProblem ){
        fWriteErr( `concord set: rollback failed: ${sRestoreProblem}\n` );
      }
      return 1;
    }
  } catch( xError ){
    const sRestoreProblem = ( aDeps.fsRestoreFiles || fsRestoreFiles )( maOriginal );
    fWriteErr( `concord set: payload set but cache update failed: ${xError.message}\n` );
    if( sRestoreProblem ){
      fWriteErr( `concord set: rollback failed: ${sRestoreProblem}\n` );
    }
    return 1;
  }
  const nLineAfter = nLineBefore ?? Math.max( 1,
    aBefore.toString( "utf8" ).split( "\n" ).length );
  fWrite( `${sTag} ${sRelative}`
    + ( nLineBefore === null ? `:L${nLineAfter} added\n`
      : `:L${nLineBefore} -> :L${nLineAfter} set\n` ));
  return 0;
};

module.exports = { fzMain, faKind, sUsage };
