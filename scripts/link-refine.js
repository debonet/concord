"use strict";

const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "./project-relationship-context.js" );
const {
  faLegacyLedger, faReviewRecords, faLedger, fWriteReviewed,
  faReviewLedgerState, faMarkCandidate
} = require( "./link-refine-ledger.js" );

// @implements s-dll578
// #im-ab253e29
// @tested-by #ut-m2t0c3
const fsInstructions = ( aRef, bFileComplete ) => {
  if( aRef.sKind === "tested-by" && aRef.sReason !== null ){
    return bFileComplete
      ? "This is the last open link in this file. Correct or remove this "
        + "invalid @tested-by directive; do not mark it keep. After the edit, "
        + "run `next_command`; it runs `concord diagnostics` before requesting "
        + "another candidate."
      : "This @tested-by directive is invalid. Correct its target or scope "
        + "using the supplied test context, or remove it if the relationship "
        + "is false. Do not mark it keep. Then run `next_command`.";
  }
  return bFileComplete
    ? "This is the last open link in this file. For a legacy @tested-by, "
      + "replace the file-only target with the one supported test-unit target "
      + "and scope it to that code region; retain it only if no specific test "
      + "unit accurately covers the whole region. After the edit, run "
      + "`next_command`; it runs `concord diagnostics` before requesting "
      + "another candidate."
    : "Review the linked specification or interactive check, source, and "
      + "tests. For a legacy @tested-by, select a supplied test unit only "
      + "when its proof statements overlap the implementation statements for "
      + "this region; replace the file-only target with that test-unit target "
      + "and scope the group to the code region. Retain a file-only target "
      + "only when its whole-file claim is accurate and cannot be refined. "
      + "Narrow other valid links when evidence supports it; remove the "
      + "directive if a relationship is false or unrelated; keep valid "
      + "file-wide @implements or @checks with --mark. Then run "
      + "`next_command`. Do not guess a boundary.";
};
// @implements s-b0zh9k
// #im-0e63d909
// @tested-by #ut-xquemh
const fsReviewId = ( aRef, nOccurrence ) => "link-" + crypto.createHash( "sha256" )
  .update(JSON.stringify([
    aRef.sKind,
    aRef.sPathCode || aRef.sPath,
    aRef.sTarget.trim(),
    nOccurrence
  ]), "utf8" ).digest( "hex" ).slice( 0, 16 );
const fsLegacyReviewId = ( aRef ) => "link-" + crypto.createHash( "sha256" )
  .update(JSON.stringify([
    aRef.sKind,
    aRef.sPathCode || aRef.sPath,
    aRef.nLine,
    aRef.sTarget.trim()
  ]), "utf8" ).digest( "hex" ).slice( 0, 16 );

// @implements s-vnyh3u
// #im-9297350b
// @tested-by #ut-o1csyp
// @tested-by #it-ygrkfw
const fnShardForReview = ( sReviewId, nFanout ) => {
  const sHash = crypto.createHash( "sha256" )
    .update( sReviewId, "utf8" ).digest( "hex" );
  return BigInt( "0x" + sHash ) % nFanout + 1n;
};

// @implements s-y2844l
// #im-e6c386d0
// @tested-by #ut-hxq1ww
const faShardParsed = ( sValue ) => {
  if( typeof sValue !== "string" ){ return null;}
  const aMatch = /^(\d+)\/(\d+)$/.exec( sValue );
  if( aMatch === null ){ return null;}
  const nIndex = BigInt( aMatch[ 1 ] );
  const nFanout = BigInt( aMatch[ 2 ] );
  return nIndex > 0n && nFanout > 0n && nIndex <= nFanout
    ? { nIndex, nFanout, sValue: `${nIndex}/${nFanout}` }
    : null;
};

// @implements s-fm7gwn
// #im-a09d2e9a
// @tested-by #ut-1l6pai
const fbInShard = ( aRef, aShard ) => aShard === null
  || fnShardForReview( aRef.sReviewId, aShard.nFanout )
    === aShard.nIndex;

// @implements s-wvxc6z
// #im-371cd045
// @tested-by #ut-ve0ux5
// @tested-by #ut-i26yw5
// @tested-by #it-q2aavi
const fzMarkShardGuard = ( aCandidate, sReviewId, aShard, fWriteErr ) => {
  if( !fbInShard( aCandidate, aShard )){
    fWriteErr( `concord migrate link-refine: candidate ${sReviewId}`
      + ` is not assigned to shard ${aShard.sValue}\n` );
    return 1;
  }
  return 0;
};

// @implements s-xubr7e
// @implements s-ofjnmo
// @implements s-sqvdh9
// #im-41dff532
// @tested-by #it-9nj65t
// @tested-by #ut-lu6h6d
const fsConcordCommand = ( sDirRoot ) => {
  try{
    const aPackage = JSON.parse( fs.readFileSync(
      path.join( sDirRoot, "package.json" ), "utf8"
    ));
    return aPackage.name === "@debonet/concord"
      && fs.existsSync( path.join( sDirRoot, "bin", "concord" ))
      ? "bin/concord" : "concord";
  }
  catch( e ){ return "concord";}
};

const fsNextCommand = ( sConcord, aShard, bFileComplete ) => {
  const sShard = aShard === null ? "" : ` --shard ${aShard.sValue}`;
  const sNext = `${sConcord} migrate link-refine --next${sShard}`;
  return bFileComplete ? `${sConcord} diagnostics && ${sNext}` : sNext;
};

// @implements s-od1qw1
// @implements s-syibma
// #im-e0efac5d
// @tested-by #it-sil9z2
// @tested-by #ut-6yxfjh
const faNextResult = (
  vaOpen, vaOpenAll, aShard, sConcord, vaStale, aModel
) => {
  const aCandidate = vaOpen[ 0 ];
  const sPathCandidate = aCandidate.sPathCode || aCandidate.sPath;
  const nFileRemaining = vaOpenAll.filter(( aEntry ) => (
    aEntry.sReviewId !== aCandidate.sReviewId
    && ( aEntry.sPathCode || aEntry.sPath ) === sPathCandidate
  )).length;
  const bFileComplete = nFileRemaining === 0;
  return {
    available: true,
    shard: aShard === null ? null : aShard.sValue,
    remaining_count: vaOpen.length - 1,
    file_remaining_count: nFileRemaining,
    file_complete: bFileComplete,
    next_command: fsNextCommand( sConcord, aShard, bFileComplete ),
    stale_review_ids: vaStale.map(( aEntry ) => aEntry.sReviewId ),
    candidate: faReviewContext( aModel, aCandidate, bFileComplete )
  };
};

// @implements s-5ba7j5
// @implements s-6o49wi
// @implements s-vh7zar
// #im-434c3a03
// @tested-by #ut-9me5lv
// @tested-by #ut-jf0e6g
// @tested-by #ut-jy1pd7
const faMarkResult = (
  sReviewId, nRemaining, nFileRemaining, sConcord, aShard
) => {
  const bFileComplete = nFileRemaining === 0;
  return {
    marked: sReviewId,
    decision: "keep",
    remaining_count: nRemaining,
    file_remaining_count: nFileRemaining,
    file_complete: bFileComplete,
    next_command: fsNextCommand( sConcord, aShard, bFileComplete ),
    instructions: bFileComplete
      ? "This is the last open link in this file. Run `next_command`; it runs `concord diagnostics` before requesting another candidate."
      : "This candidate remains file-wide. Run `next_command` to continue reviewing the queue."
  };
};

// @implements s-dsknnx
// @implements s-5ep1ix
// @implements s-zikeka
// #im-8560e47d
// @tested-by #ut-p5yma8
// @tested-by #ut-czms6l
// @tested-by #it-3tk5hi
// @tested-by #it-c41xhe
const fvaCandidate = ( aModel ) => {
  const vaRef = aModel.aLines.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "tested-by"
      ? aRef.bFileWide || aRef.sReason !== null
      : aRef.sReason === null && aRef.bFileWide
        && [ "implements", "checks" ].includes( aRef.sKind )
    )
    .sort(( aA, aB ) => (
      ( aA.sPathCode || aA.sPath ).localeCompare( aB.sPathCode || aB.sPath )
      || aA.nLine - aB.nLine || aA.sKind.localeCompare( aB.sKind )
    ));
  const anOccurrences = new Map();
  return vaRef.map(( aRef ) => {
    const sIdentity = JSON.stringify([
      aRef.sKind,
      aRef.sPathCode || aRef.sPath,
      aRef.sTarget.trim()
    ]);
    const nOccurrence = ( anOccurrences.get( sIdentity ) || 0 ) + 1;
    anOccurrences.set( sIdentity, nOccurrence );
    return { ...aRef,
      sReviewId: fsReviewId( aRef, nOccurrence ),
      sLegacyReviewId: fsLegacyReviewId( aRef ) };
  });
};

const fsMarkerText = ( aModel, sId ) => {
  const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
  return vaMarker.length === 1 ? vaMarker[ 0 ].sText : null;
};

// @implements s-euvmsh
// @implements s-zouz7z
// @implements s-ypij1e
// @implements s-t22npb
// @implements s-acolcs
// #im-1a6db71e
// @tested-by #ut-ihdm7r
// @tested-by #ut-yqo0bi
// @tested-by #it-sil9z2
// @tested-by #it-9nj65t
// @tested-by #ut-ks1ikw
// @tested-by #ut-su0vdv
// @tested-by #ut-714ygy
const faReviewContext = ( aModel, aRef, bFileComplete ) => {
  const sPathCode = aRef.sPathCode || aRef.sPath;
  const aFile = aModel.vaCode.find(( aEntry ) => aEntry.sPath === sPathCode );
  const aTest = aRef.sKind !== "tested-by" ? null
    : aRef.bLegacyTestFile
      ? aModel.vaTestParsed.find(( aEntry ) => aEntry.sPath === aRef.sTarget)
      : aModel.vaTestParsed.find(( aEntry ) => aEntry.vaCall.some(( aCall ) => (
        aCall.sKind === "test" && aCall.sUnitId === aRef.sTestUnitId
      ))) || null;
  const vaImplemented = aModel.aLines.vaImplements
    .filter(( aImpl ) => ( aImpl.sPathCode || aImpl.sPath ) === sPathCode
      && aImpl.nSourceStartLine < aRef.nSourceEndLine
      && aImpl.nSourceEndLine > aRef.nSourceStartLine )
    .map(( aImpl ) => aImpl.sId );
  return {
    review_id: aRef.sReviewId,
    relationship: aRef.sKind,
    target: aRef.sTarget,
    link_problem: aRef.sReason,
    code_file: sPathCode,
    directive_line: aRef.nLine,
    linked_text: aRef.sKind === "tested-by"
      ? null : fsMarkerText( aModel, aRef.sId ),
    source: aFile === undefined ? "" : aFile.sText,
    test_file: aTest === null ? null : aTest.sPath,
    test_source: aTest === null ? null : aTest.sText,
    implemented_statements: Array.from(
      new Set( vaImplemented )
    ).map(( sId ) => ({ sId, sText: fsMarkerText( aModel, sId) })),
    test_units: aTest === null ? [] : aTest.vaCall
      .filter(( aCall ) => aCall.sKind === "test"
        && ( aRef.bLegacyTestFile || aCall.sUnitId === aRef.sTestUnitId ))
      .map(( aCall ) => ({
        target: `#${aCall.sUnitId}`,
        first_line: aCall.nFirstLine,
        last_line: aCall.nLastLine,
        name: aCall.sName,
        proves: aCall.vaStmt.map(( aStmt ) => ({
          sId: aStmt.sId, sText: fsMarkerText( aModel, aStmt.sId )
        }))
      })),
    test_proves: aTest === null ? [] : aTest.vaLink
      .filter(( aLink ) => aLink.sReason === null)
      .map(( aLink ) => ({ sId: aLink.sId, sText: fsMarkerText( aModel, aLink.sId) })),
    instructions: fsInstructions( aRef, bFileComplete )
  };
};

// @implements s-0ueftg
// @implements s-6bdb49
// @tested-by #ut-gxtr92
// #im-92effbe5
const fzWriteCount = ( vaCandidateAll, asReviewed, aShard, fWrite ) => {
  const vaCandidate = vaCandidateAll.filter(( aEntry ) => fbInShard(
    aEntry, aShard
  ));
  const vaOpen = vaCandidate.filter(( aEntry ) => (
    !asReviewed.has( aEntry.sReviewId )
  ));
  fWrite( String( vaOpen.length ) + "\n" );
  return 0;
};

// @implements s-syibma
// #im-f1174da0
// @tested-by #ut-t8buh0
const faOpenForShard = ( vaCandidateAll, asReviewed, aShard ) => {
  const vaCandidate = vaCandidateAll.filter(( aEntry ) => fbInShard(
    aEntry, aShard
  ));
  const vaOpenAll = vaCandidateAll.filter(( aEntry ) => (
    !asReviewed.has( aEntry.sReviewId )
  ));
  const vaOpen = vaCandidate.filter(( aEntry ) => (
    !asReviewed.has( aEntry.sReviewId )
  ));
  return { vaOpenAll, vaOpen };
};

// @tested-by #it-9nj65t
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const sConcord = fsConcordCommand( sDirRoot );
  // @implements s-7q4zt1
  // @implements s-ttcl29
  // #im-5ad23532
  // @tested-by #it-ka0k58
  // @tested-by #it-dza3iq
  // @tested-by #it-bhmelu
  // @tested-by #ut-u6kb8f
  // @tested-by #ut-al1wk2
  const sUsage = "usage: concord migrate link-refine --count [--shard <index>/<fanout>]"
    + " | --next [--shard <index>/<fanout>]"
    + " | --mark <review_id> keep [--shard <index>/<fanout>]\n";
  const sAction = vsArg[ 0 ];
  const nShardStart = sAction === "--mark" ? 3 : 1;
  const bBaseShape = sAction === "--count" || sAction === "--next"
    ? vsArg.length === 1 || vsArg.length === 3
    : sAction === "--mark" && vsArg.length === 3 ||
      sAction === "--mark" && vsArg.length === 5;
  const bMark = sAction === "--mark" && /^link-[0-9a-f]{16}$/.test( vsArg[ 1 ])
    && vsArg[ 2 ] === "keep";
  const bHasShard = vsArg.length === ( sAction === "--mark" ? 5 : 3 );
  const fShardParsed = aDeps.faShardParsed || faShardParsed;
  const aShard = bHasShard && vsArg[ nShardStart ] === "--shard"
    ? fShardParsed( vsArg[ nShardStart + 1 ] )
    : null;
  const bArgsValid = bBaseShape
    && ( sAction !== "--mark" || bMark )
    && ( !bHasShard || (
      vsArg[ nShardStart ] === "--shard" && aShard !== null
    ));
  if( !bArgsValid ){
    fWriteErr( sUsage ); return 2;
  }
  const aContext = faContextModel( sDirRoot );
  if( aContext.sProblem !== null ){
    // @implements s-f1q8z3
    // @tested-by #it-cutbt9
    // @tested-by #it-ni3ufi
    // @tested-by #ut-2l1vdg
    // #im-b5ed1e08
    fWriteErr( `concord migrate link-refine: ${aContext.sProblem}\n` ); return 2;
  }
  let aLedger;
  try { aLedger = faLedger( sDirRoot ); }
  catch( e ){
    fWriteErr( `concord migrate link-refine: ${e.message}\n` ); return 1;
  }
  const vaCandidateAll = fvaCandidate( aContext.aModel );
  const { asReviewed, vaStale } = faReviewLedgerState(
    vaCandidateAll, aLedger.vaReviewed
  );
  const { vaOpenAll, vaOpen } = faOpenForShard(
    vaCandidateAll, asReviewed, aShard
  );
  if( sAction === "--count" ){
    return fzWriteCount( vaCandidateAll, asReviewed, aShard, fWrite );
  }
  if( sAction === "--mark" ){
    const aMarked = faMarkCandidate(
      vaCandidateAll, vsArg[ 1 ], aLedger, asReviewed, false
    );
    if( aMarked.sProblem !== null ){
      fWriteErr( `concord migrate link-refine: ${aMarked.sProblem}\n` );
      return 1;
    }
    const aCandidate = aMarked.aCandidate;
    const nShardStatus = fzMarkShardGuard(
      aCandidate, vsArg[ 1 ], aShard, fWriteErr
    );
    if( nShardStatus !== 0 ){ return nShardStatus; }
    try {
      const aRecorded = faMarkCandidate(
        vaCandidateAll, vsArg[ 1 ], aLedger, asReviewed
      );
      if( aRecorded.sProblem !== null ){
        fWriteErr( `concord migrate link-refine: ${aRecorded.sProblem}\n` );
        return 1;
      }
    }
    catch( e ){
      fWriteErr( `concord migrate link-refine: ${e.message}\n` ); return 1;
    }
    const vaRemaining = vaOpen.filter(( aEntry ) => (
      aEntry.sReviewId !== aCandidate.sReviewId
    ));
    const sPathCandidate = aCandidate.sPathCode || aCandidate.sPath;
    const vaFileRemaining = vaOpenAll.filter(( aEntry ) => (
      aEntry.sReviewId !== aCandidate.sReviewId
      && ( aEntry.sPathCode || aEntry.sPath ) === sPathCandidate
    ));
    const nFileRemaining = vaFileRemaining.length;
    const bFileComplete = nFileRemaining === 0;
    fWrite( JSON.stringify( faMarkResult(
      vsArg[ 1 ], vaRemaining.length, nFileRemaining, sConcord, aShard
    )) + "\n" );
    return 0;
  }
  // @implements s-6s6cvb
  // @tested-by #ut-vokw2d
  // #im-2eb48b3d
  if( vaOpen.length === 0 ){
    fWrite( JSON.stringify({ available: false,
      message: aShard === null
        ? "No unreviewed eligible code links remain."
        : `No unreviewed eligible code links remain in shard ${aShard.sValue}.`,
      shard: aShard === null ? null : aShard.sValue,
      remaining_count: 0,
      next_command: null,
      stale_review_ids: vaStale.map(( aEntry ) => aEntry.sReviewId ) }) + "\n" );
    return 0;
  }
  // @implements s-fqam7r
  // #im-ad1ba4f5
  // @tested-by #it-9nj65t
  // @tested-by #ut-ylixqv
  fWrite( JSON.stringify( faNextResult(
    vaOpen, vaOpenAll, aShard, sConcord, vaStale, aContext.aModel
  )) + "\n" );
  return 0;
};

module.exports = {
  fzMain, fsInstructions, fsReviewId, fnShardForReview, fbInShard,
  fzMarkShardGuard,
  fzWriteCount,
  faOpenForShard,
  fvaCandidate, faReviewContext,
  faNextResult, faMarkResult,
  faLedger, faLegacyLedger, faReviewRecords,
  fWriteReviewed, faReviewLedgerState, faMarkCandidate, faShardParsed
};
