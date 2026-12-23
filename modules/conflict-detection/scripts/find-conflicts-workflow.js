"use strict";

const { fsConflictId } = require( "./find-conflicts-scoring.js" );
const {
  asStatus, reConflictId, faReadReview, fzWriteReview
} = require( "./find-conflicts-review-store.js" );
const {
  fsClaimStorePath, faReadClaims, fzWithClaimLock, fzWriteClaims
} = require( "./find-conflicts-claim-store.js" );
const {
  faRecordFromPair, fsReportCount, fsNextJson: fsNextJsonResponse,
  fsClaimResponse
} = require( "./find-conflicts-report.js" );

const cReportMax = 1000;
const fnCompare = ( xA, xB ) => xA < xB ? -1 : xA > xB ? 1 : 0;

// @implements s-axobha
// @tested-by #it-qz2wzd
// @tested-by #ut-if25mo
// #im-d99cf052
const fnCompareRecord = ( aA, aB ) => (
  ( Number( aB.score ) || 0 ) - ( Number( aA.score ) || 0 )
  || fnCompare( aA.first.path, aB.first.path )
  || aA.first.line - aB.first.line
  || fnCompare( aA.first.statement_id, aB.first.statement_id )
  || fnCompare( aA.second.path, aB.second.path )
  || aA.second.line - aB.second.line
  || fnCompare( aA.second.statement_id, aB.second.statement_id )
);

// @implements s-w1y11l
// #im-eb29b3f5
// @tested-by #it-6p0rjg
// @tested-by #it-rx9lks
// @tested-by #ut-6xly88
const fnCompareLastReviewed = ( aA, aB ) => {
  if( !aA.last_reviewed_at && aB.last_reviewed_at ){ return -1;}
  if( aA.last_reviewed_at && !aB.last_reviewed_at ){ return 1;}
  return fnCompare( aA.last_reviewed_at || "", aB.last_reviewed_at || "" )
    || fnCompareRecord( aA, aB );
};

// @implements s-37a70o
// @implements s-s1tiy9
// @implements s-jorvck
// @implements s-o3lq0h
// @implements s-axobha
// @implements s-cqecec
// @implements s-g6nlhg
// @implements s-o7y7jj
// @implements s-uhjodk
// @implements s-nok4q3
// #im-325124c0
// @tested-by #it-mu1aqy
// @tested-by #it-1pueon
// @tested-by #it-cgjphc
// @tested-by #it-wykgy4
// @tested-by #it-ivpli6
// @tested-by #it-wfc9cg
// @tested-by #ut-tvj56y
const faMergeCandidates = ( aReview, vaPair ) => {
  const maRecord = new Map( aReview.conflicts.map(( aRecord ) => [ aRecord.id, aRecord ]));
  const vaDetected = vaPair.slice( 0, cReportMax );
  vaDetected.forEach(( aPair ) => {
    const sId = fsConflictId( aPair );
    const aExisting = maRecord.get( sId );
    const aRecord = faRecordFromPair( aPair, aExisting?.status || "new" );
    if( aExisting?.last_reviewed_at !== undefined ){
      aRecord.last_reviewed_at = aExisting.last_reviewed_at;
    }
    maRecord.set( sId, aRecord );
  });
  const aUpdated = {
    version: 1,
    conflicts: Array.from( maRecord.values()).sort( fnCompareRecord )
  };
  const asDetected = new Set( vaDetected.map(( aPair ) => fsConflictId( aPair )));
  const vaReport = aUpdated.conflicts
    .filter(( aRecord ) => aRecord.status === "open"
      || ( aRecord.status === "new" && asDetected.has( aRecord.id )))
    .sort( fnCompareRecord );
  return { aUpdated, vaReport, nDetected: vaDetected.length };
};

// @implements s-w1y11l
// @implements s-nz8p2n
// @implements s-xno68n
// @implements s-mwj2lx
// #im-9bbfe5c6
// @tested-by #it-6p0rjg
// @tested-by #it-rx9lks
// @tested-by #ut-r31sku
const fsNextJson = ( aReview, sStatus ) => {
  const aCandidate = aReview.conflicts.filter(( aRecord ) => aRecord.status === sStatus )
    .sort( sStatus === "open" ? fnCompareLastReviewed : fnCompareRecord )[ 0 ] || null;
  return fsNextJsonResponse( aCandidate, sStatus );
};

// @implements s-szig7f
// @implements s-tiu5mc
// @implements s-7kf4xq
// @implements s-vh5m1r
// @implements s-hp3m8v
// @implements s-l6tk8o
// @implements s-ij58ip
// @implements s-u5605f
// @implements s-k4z0bs
// @implements s-uw4f3x
// @implements s-c6h4x1
// @implements s-9a4t7g
// @implements s-3jhiqw
// #im-cab2e12d
// @tested-by #it-1pueon
// @tested-by #ut-tzszhs
const fzClaimNext = ( sDirRoot, aReview, nSince, fWrite, fWriteErr ) => {
  const sClaimPath = fsClaimStorePath( sDirRoot );
  try {
    const aResult = fzWithClaimLock( sClaimPath, () => {
      const aClaims = faReadClaims( sClaimPath );
      const nCutoff = Date.now() - nSince;
      const aCandidate = aReview.conflicts.filter(( aRecord ) => (
        aRecord.status === "new"
        && ( !aClaims[ aRecord.id ] || Date.parse( aClaims[ aRecord.id ]) <= nCutoff )
      )).sort( fnCompareRecord )[ 0 ] || null;
      const sHandedOutAt = aCandidate ? new Date().toISOString() : null;
      if( aCandidate ){
        aClaims[ aCandidate.id ] = sHandedOutAt;
        fzWriteClaims( sClaimPath, aClaims );
      }
      const nRemaining = aReview.conflicts.filter(( aRecord ) => aRecord.status === "new"
        && ( !aClaims[ aRecord.id ] || Date.parse( aClaims[ aRecord.id ]) <= nCutoff )).length;
      return { aCandidate, sHandedOutAt, nRemaining };
    });
    fWrite( fsClaimResponse( aResult ));
    return 0;
  } catch( e ){
    fWriteErr( "find-conflicts: could not hand out candidate: " + e.message + "\n" );
    return 2;
  }
};

// @implements s-0e4cgz
// #im-dd58bd14
// @tested-by #it-3lkcz8
// @tested-by #it-1pueon
// @tested-by #ut-x1thi5
// @tested-by #it-a5s88h
const fzCount = ( sDirRoot, aReview, nSince, fWrite, fWriteErr ) => {
  try {
    const cAvailable = fnCountAvailable( sDirRoot, aReview, nSince );
    fWrite( fsReportCount( cAvailable ));
    return 0;
  } catch( e ){
    fWriteErr( "find-conflicts: could not read claim queue: " + e.message + "\n" );
    return 2;
  }
};

// @implements s-4phc2k
// @implements s-9tz7a2
// @implements s-ij58ip
// #im-63a5b54f
// @tested-by #ut-map5i8
const fnCountAvailable = ( sDirRoot, aReview, nSince ) => {
  const sClaimPath = fsClaimStorePath( sDirRoot );
  return fzWithClaimLock( sClaimPath, () => {
    const aClaims = faReadClaims( sClaimPath );
    const nCutoff = Date.now() - nSince;
    return aReview.conflicts.filter(( aRecord ) => aRecord.status === "new"
      && ( !aClaims[ aRecord.id ] || Date.parse( aClaims[ aRecord.id ]) <= nCutoff )).length;
  });
};

// @implements s-3qdzw2
// @implements s-e0aj7e
// @implements s-58tw54
// @implements s-o7y7jj
// @implements s-uhjodk
// @implements s-nok4q3
// #im-82d91576
// @tested-by #it-mu1aqy
// @tested-by #it-cgjphc
// @tested-by #it-1pueon
// @tested-by #ut-i9jlok
const fzMark = ( aMark, sDirRoot, fWrite, fWriteErr ) => {
  if( !reConflictId.test( aMark.sId )){
    fWriteErr( "find-conflicts: invalid conflict id\n" );
    return 2;
  }
  if( !asStatus.has( aMark.sStatus )){
    fWriteErr( "find-conflicts: invalid status\n" );
    return 2;
  }
  const aRead = faReadReview( sDirRoot );
  if( aRead.sProblem !== null ){
    fWriteErr( "find-conflicts: " + aRead.sProblem + "\n" );
    return 2;
  }
  const aRecord = aRead.aReview.conflicts.find(( aItem ) => aItem.id === aMark.sId );
  if( !aRecord ){
    fWriteErr( "find-conflicts: unknown conflict id " + aMark.sId + "\n" );
    return 2;
  }
  aRecord.status = aMark.sStatus;
  aRecord.last_reviewed_at = new Date().toISOString();
  const sProblem = fzWriteReview( sDirRoot, aRead.aReview );
  if( sProblem !== null ){
    fWriteErr( "find-conflicts: " + sProblem + "\n" );
    return 2;
  }
  fWrite( "Marked " + aMark.sId + " as " + aMark.sStatus + ".\n" );
  return 0;
};

module.exports = {
  fnCompareRecord, fnCompareLastReviewed, faMergeCandidates,
  fsNextJson, fzClaimNext, fzCount, fnCountAvailable, fzMark
};
