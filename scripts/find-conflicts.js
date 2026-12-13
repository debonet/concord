"use strict";

const { faCandidatePairs } = require( "./find-conflicts-scoring.js" );
const { faReadReview, fzWriteReview } = require( "./find-conflicts-review-store.js" );
const { fvaClaimForModel } = require( "./find-conflicts-claims.js" );
const {
  faMergeCandidates, fsNextJson, fzClaimNext, fzCount,
  fnCountAvailable, fzMark
} = require( "./find-conflicts-workflow.js" );
const { fsReportHuman, fsReportCount } = require( "./find-conflicts-report.js" );

const cReportDefault = 100;
const cReportMax = 1000;

// @implements s-3qdzw2
// @implements s-5holqh
// @implements s-w3u13c
// @implements s-ij58ip
// @implements s-xno68n
// @implements s-49pthq
// #im-fa0841d7
// @tested-by #it-mu1aqy
// @tested-by #it-1pueon
// @tested-by #it-cgjphc
// @tested-by #ut-owvbze
const faOptions = ( vsArg ) => {
  if([ "--nextreview", "--nextopen", "--count" ].includes( vsArg[ 0 ])){
    if( vsArg[ 0 ] === "--nextopen" ){ return vsArg.length === 1 ? { sNext: "open" } : null; }
    if( vsArg.length === 1 ){ return vsArg[ 0 ] === "--nextreview" ? { sNext: "new", nSince: 3600000 } : { sMode: "count", nSince: 3600000 }; }
    if( vsArg.length === 3 && vsArg[ 1 ] === "--since" ){
      const nSince = fnDurationMs( vsArg[ 2 ] );
      if( nSince === null ){ return null; }
      return vsArg[ 0 ] === "--nextreview" ? { sNext: "new", nSince } : { sMode: "count", nSince };
    }
    return null;
  }
  if( vsArg[ 0 ] === "--mark" ){
    if( vsArg.length !== 3 ){
      return null;
    }
    return { aMark: { sId: vsArg[ 1 ], sStatus: vsArg[ 2 ] }};
  }
  let nLimit = cReportDefault;
  let bHuman = false;
  let bLimit = false;
  for( let n = 0; n < vsArg.length; n++ ){
    if( vsArg[ n ] === "--human" && !bHuman ){
      bHuman = true;
    } else if( vsArg[ n ] === "--limit" && !bLimit && n + 1 < vsArg.length
      && /^[1-9]\d*$/.test( vsArg[ n + 1 ] ) ){
      nLimit = Number( vsArg[ ++n ] );
      bLimit = true;
      if( nLimit > cReportMax ){ return null;}
    } else {
      return null;
    }
  }
  if( bLimit && !bHuman ){ return null; }
  return { nLimit, bHuman };
};

// @implements s-49pthq
// @tested-by #it-1pueon
// @tested-by #ut-nnpx1b
// #im-9713ef72
const fnDurationMs = ( sDuration ) => {
  const aMatch = /^(\d+)(s|m|h|d)$/.exec( sDuration );
  if( sDuration === "0" ){ return 0; }
  if( !aMatch ){ return null; }
  const nMultiplier = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[ aMatch[ 2 ]];
  const nMs = Number( aMatch[ 1 ]) * nMultiplier;
  return Number.isSafeInteger( nMs ) ? nMs : null;
};

const sUsage = "usage: concord find-conflicts [--human] [--limit <n>]\n"
  + "       concord find-conflicts --count [--since <duration>]\n"
  + "       concord find-conflicts --nextreview [--since <duration>]\n"
  + "       concord find-conflicts --nextopen\n"
  + "       duration: nonnegative integer with s, m, h or d suffix; default 1h\n"
  + "       concord find-conflicts --mark <id> <new|open|resolved|incorrect>\n";

// @implements s-w3u13c
// @implements s-wroxli
// @implements s-k28ggu
// @implements s-a5663z
// @implements s-6j3n2p
// @implements s-a7d2ke
// @implements s-1o8t4f
// @implements s-xrmdr0
// @implements s-4we0bz
// @implements s-2gc1dv
// #im-4a253177
// @tested-by #ut-unk6hz
// @tested-by #it-3lkcz8
// @tested-by #it-scat3g
// @tested-by #it-1pueon
// @tested-by #it-dkeoca
// @tested-by #ut-d0ya12
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
  const fWriteError = fWriteErr || fWrite;
  const aOptions = faOptions( vsArg );
  if( aOptions === null ){
    fWriteError( sUsage );
    return 2;
  }
  if( aOptions.aMark ){
    return fzMark( aOptions.aMark, sDirRoot, fWrite, fWriteError );
  }

  const aReviewRead = faReadReview( sDirRoot );
  if( aReviewRead.sProblem !== null ){
    fWriteError( "find-conflicts: " + aReviewRead.sProblem + "\n" );
    return 2;
  }
  if( aOptions.sNext ){
    if( aOptions.sNext === "new" ){
      return fzClaimNext( sDirRoot, aReviewRead.aReview, aOptions.nSince, fWrite, fWriteError );
    }
    fWrite( fsNextJson( aReviewRead.aReview, aOptions.sNext ));
    return 0;
  }
  if( aOptions.sMode === "count" ){
    return fzCount( sDirRoot, aReviewRead.aReview, aOptions.nSince, fWrite, fWriteError );
  }
  const { ConfigReader } = require( "./concord-config.js" );
  const { TreeReader, faModel, faRoots } = require( "./spec-map-index.js" );
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){
    fWriteError( "find-conflicts: " + aRead.sProblem + "\n" );
    return 2;
  }
  const reader = new TreeReader( sDirRoot, aRead.aConfig, undefined );
  const aModel = faModel({
    sDirRoot,
    vaSpec: reader.fvaSpec(),
    vaTest: reader.fvaTest(),
    ...reader.faFilesRead(),
    vaRecord: reader.fvaRecord(),
    fbExists: ( sPath ) => reader.fbExists( sPath ),
    aFiles: reader,
    aObsInput: reader.faObservationInput(),
    aParseCache: reader.aParseCache
  });
  const vaClaim = aModel.vaMarker.filter(( aMarker ) => (
    [ "s", "g" ].includes( aMarker.sType )
      || aMarker.sType === "m" && !( aModel.vaSupersession || [])
        .some(( aEntry ) => aEntry.sOld === aMarker.sId )
  ));
  const vaAnchoredClaim = fvaClaimForModel( aModel, faRoots );
  const vaPair = faCandidatePairs( vaAnchoredClaim );
  const { aUpdated, vaReport } = faMergeCandidates( aReviewRead.aReview, vaPair );
  const aSummary = {
    claims_considered: vaClaim.length,
    claims_anchored: vaAnchoredClaim.length,
    candidate_pairs: vaReport.length,
    reported: Math.min( vaReport.length, aOptions.nLimit )
  };
  const sProblem = fzWriteReview( sDirRoot, aUpdated );
  if( sProblem !== null ){
    fWriteError( "find-conflicts: " + sProblem + "\n" );
    return 2;
  }
  if( aOptions.bHuman ){
    fWrite( fsReportHuman( vaReport, aOptions.nLimit, aSummary ));
  } else {
    try {
      fWrite( fsReportCount( fnCountAvailable( sDirRoot, aUpdated, 3600000 )));
    } catch( e ){
      fWriteError( "find-conflicts: could not count eligible candidates: " + e.message + "\n" );
      return 2;
    }
  }
  return 0;
};

module.exports = { fzMain, faOptions, fnDurationMs };
