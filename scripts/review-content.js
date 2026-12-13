"use strict";

const fs = require( "fs" );
const path = require( "path" );

const {
  faCandidates, faContext, faRelationships, fsReviewId, fsEvidenceHash
} = require( "./review-content-candidates.js" );
const {
  fsClaimStorePath, faReadClaims, fzWithClaimLock, fzWriteClaims,
  fzReadRecords, faOpenCandidates, asVerdict, reReviewId, sStateDir
} = require( "./review-content-state.js" );
const sNextInstructions = "Review exactly this specification statement or motive using the supplied evidence and criteria. Do not edit files or record a verdict. Return one evidence-based verdict and this response's remaining_count to the coordinator; the coordinator records the verdict with `concord review-content --mark <review-id> <verdict> --note <evidence>`. When durable human-source context does not establish a motive's referent, use human-clarification; do not guess.";

// @implements s-lne4ix
// #im-8bc29274
// @tested-by #it-457byo
// @tested-by #ut-bnz4fh
const fzDuration = ( sDuration ) => {
  const aMatch = /^(\d+)(s|m|h|d)$/.exec( sDuration );
  if( sDuration === "0" ){ return 0; }
  if( !aMatch ){ return null; }
  const nMs = Number( aMatch[ 1 ]) * { s: 1000, m: 60000, h: 3600000, d: 86400000 }[ aMatch[ 2 ]];
  return Number.isSafeInteger( nMs ) ? nMs : null;
};

// @implements s-g9swct
// #im-6536d4aa
// @tested-by #it-457byo
// @tested-by #ut-dpp76m
const faOptions = ( vsArg ) => {
  if( vsArg.length === 0 ){ return { sMode: "count", nSince: 3600000 }; }
  const sMode = vsArg[ 0 ];
  if([ "--count", "--nextreview" ].includes( sMode )){
    if( vsArg.length === 1 ){ return { sMode: sMode.slice( 2 ), nSince: 3600000 }; }
    if( vsArg.length === 3 && vsArg[ 1 ] === "--since" ){
      const nSince = fzDuration( vsArg[ 2 ] );
      return nSince === null ? null : { sMode: sMode.slice( 2 ), nSince };
    }
    return null;
  }
  if( sMode === "--mark" ){
    if( vsArg.length === 3 && reReviewId.test( vsArg[ 1 ]) && asVerdict.has( vsArg[ 2 ] )){
      return { sMode: "mark", sId: vsArg[ 1 ], sVerdict: vsArg[ 2 ], sNote: "" };
    }
    if( vsArg.length === 5 && reReviewId.test( vsArg[ 1 ]) && asVerdict.has( vsArg[ 2 ])
      && vsArg[ 3 ] === "--note" && vsArg[ 4 ].trim() !== "" ){
      return { sMode: "mark", sId: vsArg[ 1 ], sVerdict: vsArg[ 2 ], sNote: vsArg[ 4 ] };
    }
  }
  return null;
};

const sUsage = "usage: concord review-content [--count] [--since <duration>]\n"
  + "       concord review-content --nextreview [--since <duration>]\n"
  + "       concord review-content --mark <review-id> <verdict> --note <evidence>\n"
  + "       verdicts: adequate, needs-splitting, needs-context, human-clarification, unclear\n"
  + "       duration: nonnegative integer with s, m, h or d suffix; default 1h\n";

// @implements s-g9swct
// @implements s-ptcspv
// @implements s-5woy4l
// @implements s-kxbyu7
// @implements s-jhfhgy
// @implements s-cvhrd8
// @implements s-x75lvl
// @implements s-pbwngn
// @implements s-5ocq59
// @implements s-g3i5d4
// @implements s-hibvrr
// @implements s-lrj6fy
// @implements s-kjlp5v
// @implements s-z7aqfl
// #im-ed65f528
// @tested-by #it-457byo
// @tested-by #it-2qgove
// @tested-by #ut-mmrsue
// @tested-by #ut-rjz603
// @tested-by #ut-xyqpll
// @tested-by #ut-cpcz7y
// @tested-by #ut-l6spna
// @tested-by #ut-6rzjku
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const aOptions = faOptions( vsArg );
  if( aOptions === null ){
    fWriteErr( sUsage );
    return 2;
  }
  const { ConfigReader } = require( "./concord-config.js" );
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){
    fWriteErr( "review-content: " + aRead.sProblem + "\n" );
    return 2;
  }
  let vaCandidate;
  try{
    const fBuildCandidateIndex = aDeps.faBuildCandidateIndex || (() => {
      const { TreeReader, faModel } = require( "./spec-map-index.js" );
      const reader = new TreeReader( sDirRoot, aRead.aConfig, undefined );
      const aModel = faModel({
        sDirRoot, vaSpec: reader.fvaSpec(), vaTest: reader.fvaTest(),
        ...reader.faFilesRead(), vaRecord: reader.fvaRecord(),
        fbExists: ( sPath ) => reader.fbExists( sPath ), aFiles: reader,
        aObsInput: reader.faObservationInput(), aParseCache: reader.aParseCache
      });
      return faCandidates( sDirRoot, aModel );
    });
    vaCandidate = fBuildCandidateIndex();
  } catch( e ){
    fWriteErr( `review-content: could not build candidate index: ${e.message}\n` );
    return 2;
  }
  const aReadRecords = fzReadRecords( sDirRoot );
  if( aReadRecords.sProblem !== null ){
    fWriteErr( "review-content: " + aReadRecords.sProblem + "\n" );
    return 2;
  }
  const maRecord = aReadRecords.maRecord;
  if( aOptions.sMode === "mark" ){
    const aCandidate = vaCandidate.find(( aItem ) => aItem.id === aOptions.sId );
    if( aCandidate === undefined ){
      fWriteErr( `review-content: no current candidate ${aOptions.sId}\n` );
      return 2;
    }
    if( aOptions.sNote === "" ){
      fWriteErr( "review-content: --note is required for this verdict\n" );
      return 2;
    }
    const aRecord = {
      version: 1, id: aCandidate.id, semantic_id: aCandidate.semantic_id,
      content_hash: aCandidate.content_hash, verdict: aOptions.sVerdict,
      note: aOptions.sNote, reviewed_at: new Date().toISOString()
    };
    const sDir = path.join( sDirRoot, sStateDir );
    const sRecordPath = path.join( sDir, aCandidate.id + ".json" );
    try {
      fs.mkdirSync( sDir, { recursive: true });
      const sTempPath = sRecordPath + ".tmp-" + process.pid;
      fs.writeFileSync( sTempPath, JSON.stringify( aRecord, null, 2 ) + "\n" );
      fs.renameSync( sTempPath, sRecordPath );
    } catch( e ){
      fWriteErr( `review-content: could not record verdict: ${e.message}\n` );
      return 2;
    }
    fWrite( JSON.stringify({ recorded: true, candidate_id: aCandidate.id,
      verdict: aRecord.verdict, remaining_count: faOpenCandidates(
        vaCandidate, new Map([ ...maRecord, [ aRecord.id, aRecord ] ])
      ).length }) + "\n" );
    return 0;
  }

  const vaOpen = faOpenCandidates( vaCandidate, maRecord );
  const sClaimPath = fsClaimStorePath( sDirRoot );
  try {
    if( aOptions.sMode === "count" ){
      const nCutoff = Date.now() - aOptions.nSince;
      const nCount = fzWithClaimLock( sClaimPath, () => {
        const aClaims = faReadClaims( sClaimPath );
        return vaOpen.filter(( aCandidate ) => !aClaims[ aCandidate.id ]
          || Date.parse( aClaims[ aCandidate.id ]) <= nCutoff ).length;
      });
      fWrite( String( nCount ) + "\n" );
      return 0;
    }
    const aResult = fzWithClaimLock( sClaimPath, () => {
      const aClaims = faReadClaims( sClaimPath );
      const nCutoff = Date.now() - aOptions.nSince;
      const aCandidate = vaOpen.find(( aItem ) => !aClaims[ aItem.id ]
        || Date.parse( aClaims[ aItem.id ]) <= nCutoff ) || null;
      const sHandedOutAt = aCandidate ? new Date().toISOString() : null;
      if( aCandidate ){
        aClaims[ aCandidate.id ] = sHandedOutAt;
        fzWriteClaims( sClaimPath, aClaims );
      }
      const nRemaining = vaOpen.filter(( aItem ) => aItem.id !== aCandidate?.id
        && ( !aClaims[ aItem.id ] || Date.parse( aClaims[ aItem.id ]) <= nCutoff )).length;
      return { aCandidate, sHandedOutAt, nRemaining };
    });
    fWrite( JSON.stringify({
      instructions: aResult.aCandidate
        ? sNextInstructions + ( aResult.nRemaining > 0
          ? " There are likely additional candidates; launch another content-reviewer if capacity is available."
          : " No additional candidates are eligible right now." )
        : "There are no additional content-review candidates to review at this time.",
      review_dispatch: aResult.aCandidate ? {
        required: true, agent: "content-reviewer",
        reviewer_start_command: "concord review-content --nextreview",
        remaining_count_field: "remaining_count",
        unit_of_work: "One reviewer receives exactly one current specification statement or motive.",
        parallelism: "The harness launches independent reviewers; Concord timestamps handouts to prevent duplicates.",
        coordination: "Reviewers are read-only. The coordinator records only their returned verdict with --mark."
      } : null,
      remaining_count: aResult.nRemaining,
      handed_out_at: aResult.sHandedOutAt,
      candidate: aResult.aCandidate
    }, null, 2 ) + "\n" );
    return 0;
  } catch( e ){
    fWriteErr( "review-content: queue error: " + e.message + "\n" );
    return 2;
  }
};

module.exports = {
  fzMain, faCandidates, faContext, faRelationships, fsReviewId,
  fsEvidenceHash, faOptions, fsClaimStorePath, faReadClaims, fzReadRecords
};
