"use strict";

const crypto = require( "crypto" );
const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );

const sStateDir = ".concord/content-reviews";
const sNextInstructions = "Review exactly this specification statement or motive using the supplied evidence and criteria. Do not edit files or record a verdict. Return one evidence-based verdict and this response's remaining_count to the coordinator; the coordinator records the verdict with `concord review-content --mark <review-id> <verdict> --note <evidence>`. When durable human-source context does not establish a motive's referent, use human-clarification; do not guess.";
const asVerdict = new Set([
  "adequate", "needs-splitting", "needs-context", "human-clarification", "unclear"
]);
const reReviewId = /^content-[a-f0-9]{16}$/;

const fnCompare = ( sA, sB ) => sA < sB ? -1 : sA > sB ? 1 : 0;
const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

// @implements s-emf3el@d43290a
// @tested-by #t-gwkdk9
// @tested-by #t-7kznj6
const fsEvidenceHash = ( aEvidence ) => crypto.createHash( "sha256" )
  .update( JSON.stringify( aEvidence )).digest( "hex" );

// @implements s-emf3el@d43290a
const fsReviewId = ( aMarker, aEvidence = {} ) => "content-" + crypto.createHash( "sha256" )
  .update( JSON.stringify([
    aMarker.sType, aMarker.sId || aMarker.sIdPart,
    fsEvidenceHash( aEvidence )
  ])).digest( "hex" ).slice( 0, 16 );

// @implements s-5ka78f@64f1ab5
// @implements s-air9kq@9e64035
// @tested-by #t-gwkdk9
// @tested-by #t-zfaj1q
const faContext = ( sDirRoot, aMarker ) => {
  const sPath = path.join( sDirRoot, aMarker.sPath );
  let vsLine = [];
  try { vsLine = fs.readFileSync( sPath, "utf8" ).split( /\r?\n/ );}
  catch( e ){ return { heading: null, context: null }; }
  const nLine = Math.max( 0, aMarker.nLine - 1 );
  let sHeading = null;
  for( let n = nLine; n >= 0; n-- ){
    if( /^#{1,6}\s/.test( vsLine[ n ] )){ sHeading = vsLine[ n ]; break; }
  }
  const nStart = Math.max( 0, nLine - 3 );
  const nEnd = Math.min( vsLine.length, nLine + 4 );
  return {
    heading: sHeading,
    markedLine: vsLine[ nLine ] || "",
    context: vsLine.slice( nStart, nEnd )
      .map(( sText, n ) => ({ line: nStart + n + 1, text: sText }))
  };
};

const faMarkerSummary = ( aMarker ) => ({
  semantic_id: aMarker.sId,
  type: aMarker.sType === "s" ? "statement" : "motive",
  path: fsPosix( aMarker.sPath ),
  line: aMarker.nLine,
  text: aMarker.sTextIncluded || aMarker.sText
});

const fsMarkerKey = ( aMarker ) => aMarker?.sId || null;

// @implements s-5ka78f@64f1ab5
// @implements s-hdc30x@6753aba
// @tested-by #t-gwkdk9
// @tested-by #t-zfaj1q
const faRelationships = ( aMarker, aModel ) => {
  const aRootRefs = aModel.aRootRefs || {};
  const sId = fsMarkerKey( aMarker );
  const aList = ( aRootRefs.vaList || []).find(( aEntry ) => (
    fsMarkerKey( aEntry.aMarker ) === sId
  ));
  const vaRoots = aList === undefined ? [] : aList.vaRef
    .filter(( aRef ) => aRef.sReason === null && aRef.aTarget )
    .map(( aRef ) => faMarkerSummary( aRef.aTarget ));

  const maChildren = new Map();
  const fAddChild = ( aParent, aChild ) => {
    if( !aParent || !aChild ){ return; }
    const sParent = fsMarkerKey( aParent );
    const vaChild = maChildren.get( sParent ) || [];
    vaChild.push( aChild );
    maChildren.set( sParent, vaChild );
  };
  ( aRootRefs.vaList || []).filter(( aEntry ) => aEntry.sReason === null )
    .forEach(( aEntry ) => aEntry.vaRef.forEach(( aRef ) => {
      if( aRef.sReason === null ){ fAddChild( aRef.aTarget, aEntry.aMarker ); }
    }));
  ( aRootRefs.vaInclusion || []).filter(( aEntry ) => aEntry.sReason === null )
    .forEach(( aEntry ) => fAddChild( aEntry.aTarget, aEntry.aMarker ));

  const asSeen = new Set([ sId ]);
  const vaVisit = [ aMarker ];
  const vaDerived = [];
  while( vaVisit.length > 0 ){
    const aAt = vaVisit.shift();
    ( maChildren.get( fsMarkerKey( aAt )) || []).forEach(( aChild ) => {
      const sChild = fsMarkerKey( aChild );
      if( !sChild || asSeen.has( sChild )){ return; }
      asSeen.add( sChild );
      if( aChild.sType === "s" ){ vaDerived.push( faMarkerSummary( aChild )); }
      vaVisit.push( aChild );
    });
  }
  return { roots: vaRoots, derivedStatements: vaDerived };
};

// @implements s-pdowp0@b992281
// @implements s-lqg4j2@2237f6e
// @implements s-e93af4@dbb9c35
// @implements s-ahh18p@e7476c5
// @implements s-ieouo3@c5f34e2
// @implements s-air9kq@9e64035
// @implements s-hdc30x@6753aba
// @tested-by #t-gwkdk9
// @tested-by #t-zfaj1q
const faCandidates = ( sDirRoot, aModel ) => aModel.vaMarker
  .filter(( aMarker ) => [ "s", "m" ].includes( aMarker.sType )
    && aMarker.sId !== null && !aMarker.bMalformed )
  .map(( aMarker ) => {
    const aContext = faContext( sDirRoot, aMarker );
    const aRelationships = faRelationships( aMarker, aModel );
    const aReviewEvidence = {
      marked_line: aContext.markedLine,
      text: aMarker.sTextIncluded || aMarker.sText,
      heading: aContext.heading,
      context: aContext.context,
      roots: aRelationships.roots,
      derived_statements: aRelationships.derivedStatements,
      human_source_context: aMarker.sType === "m"
        ? ( aContext.context || []).map(( aLine ) => aLine.text) : []
    };
    const sContentHash = fsEvidenceHash( aReviewEvidence );
    return {
      id: fsReviewId( aMarker, aReviewEvidence ),
      type: aMarker.sType === "s" ? "statement" : "motive",
      semantic_id: aMarker.sId,
      path: fsPosix( aMarker.sPath ),
      line: aMarker.nLine,
      content_hash: sContentHash,
      marked_line: aReviewEvidence.marked_line,
      text: aReviewEvidence.text,
      heading: aContext.heading,
      context: aContext.context,
      roots: aRelationships.roots,
      derived_statements: aRelationships.derivedStatements,
      human_source_context: aReviewEvidence.human_source_context,
      criteria: aMarker.sType === "s"
        ? "Does this line express exactly one coherent, independently testable obligation? Identify separately satisfiable obligations that should each have their own statement."
        : "Can the complete human intent be understood without prior conversation or machine-authored artifacts? Identify every implicit referent; do not guess if the supplied human-source context does not establish it. Preserve the motive quotation verbatim."
    };
  }).sort(( aA, aB ) => fnCompare( aA.path, aB.path ) || aA.line - aB.line
    || fnCompare( aA.semantic_id, aB.semantic_id ));

// @implements s-5woy4l@664186e
// @implements s-jhfhgy@33b99f8
// @implements s-hibvrr@7b20e3c
// @implements s-hdzg7h@9a18916
// @tested-by #t-f1anv3
// @tested-by #t-2qgove
const fsClaimStorePath = ( sDirRoot ) => {
  if( !fs.existsSync( path.join( sDirRoot, ".git" ))){
    return path.join( sDirRoot, "tmp", "concord-content-review-claims.json" );
  }
  try {
    const sGitCommon = childProcess.execFileSync(
      "git", [ "rev-parse", "--git-common-dir" ], { cwd: sDirRoot, encoding: "utf8" }
    ).trim();
    const sCommonRoot = path.dirname( path.resolve( sDirRoot, sGitCommon ));
    return path.join( sCommonRoot, "tmp", "concord-content-review-claims.json" );
  } catch( e ){
    return path.join( sDirRoot, "tmp", "concord-content-review-claims.json" );
  }
};

// @implements s-cvhrd8@26d7602
// @tested-by #t-2qgove
const faReadClaims = ( sPath ) => {
  if( !fs.existsSync( sPath )){ return {}; }
  const aClaims = JSON.parse( fs.readFileSync( sPath, "utf8" ));
  if( aClaims === null || typeof aClaims !== "object" || Array.isArray( aClaims )
    || Object.values( aClaims ).some(( sStamp ) => typeof sStamp !== "string"
      || Number.isNaN( Date.parse( sStamp )))){
    throw new Error( "claim queue has an invalid format" );
  }
  return aClaims;
};

// @implements s-pbwngn@30aab44
// @tested-by #t-rjz603
const fzWithClaimLock = ( sPath, fAction ) => {
  const sLock = sPath + ".lock";
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  let bLocked = false;
  for( let nTry = 0; nTry < 200; nTry++ ){
    try { fs.mkdirSync( sLock ); bLocked = true; break; }
    catch( e ){
      if( e.code !== "EEXIST" ){ throw e; }
      Atomics.wait( new Int32Array( new SharedArrayBuffer( 4 )), 0, 0, 10 );
    }
  }
  if( !bLocked ){ throw new Error( "timed out waiting for the shared claim queue lock" ); }
  try { return fAction(); }
  finally { fs.rmdirSync( sLock ); }
};

const fzWriteClaims = ( sPath, aClaims ) => {
  const sTempPath = sPath + ".tmp-" + process.pid;
  fs.writeFileSync( sTempPath, JSON.stringify( aClaims, null, 2 ) + "\n" );
  fs.renameSync( sTempPath, sPath );
};

// @implements s-kxbyu7@aec28c4
// @implements s-ptcspv@d50aa3d
// @implements s-7hxhcm@b49a710
// @implements s-ps31xh@aa50757
// @implements s-z7aqfl@d19cefb
// @implements s-cvhrd8@26d7602
// @tested-by #t-f1anv3
// @tested-by #t-2qgove
const fzReadRecords = ( sDirRoot ) => {
  const sDir = path.join( sDirRoot, sStateDir );
  if( !fs.existsSync( sDir )){ return { sProblem: null, maRecord: new Map() }; }
  let vsFile;
  try { vsFile = fs.readdirSync( sDir ); }
  catch( e ){ return { sProblem: `${sStateDir} could not be read: ${e.message}` }; }
  const maRecord = new Map();
  for( const sFile of vsFile.filter(( sName ) => sName.endsWith( ".json" )).sort() ){
    const sPath = path.join( sDir, sFile );
    let aRecord;
    try { aRecord = JSON.parse( fs.readFileSync( sPath, "utf8" )); }
    catch( e ){ return { sProblem: `${sStateDir}/${sFile} is not valid JSON: ${e.message}` }; }
    if( aRecord === null || aRecord.version !== 1 || !reReviewId.test( aRecord.id )
      || !asVerdict.has( aRecord.verdict ) || typeof aRecord.content_hash !== "string"
      || typeof aRecord.note !== "string" || typeof aRecord.reviewed_at !== "string" ){
      return { sProblem: `${sStateDir}/${sFile} has an invalid format` };
    }
    maRecord.set( aRecord.id, aRecord );
  }
  return { sProblem: null, maRecord };
};

const faOpenCandidates = ( vaCandidate, maRecord ) => vaCandidate.filter(( aCandidate ) => {
  const aRecord = maRecord.get( aCandidate.id );
  return aRecord === undefined || aRecord.content_hash !== aCandidate.content_hash;
});

// @implements s-lne4ix@294aa51
// @tested-by #t-457byo
const fzDuration = ( sDuration ) => {
  const aMatch = /^(\d+)(s|m|h|d)$/.exec( sDuration );
  if( sDuration === "0" ){ return 0; }
  if( !aMatch ){ return null; }
  const nMs = Number( aMatch[ 1 ]) * { s: 1000, m: 60000, h: 3600000, d: 86400000 }[ aMatch[ 2 ]];
  return Number.isSafeInteger( nMs ) ? nMs : null;
};

// @implements s-g9swct@2407334
// @tested-by #t-457byo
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

// @implements s-g9swct@2407334
// @implements s-cvhrd8@26d7602
// @implements s-x75lvl@28d1111
// @implements s-pbwngn@30aab44
// @implements s-g3i5d4@f4076d9
// @implements s-hibvrr@7b20e3c
// @tested-by #t-457byo
// @tested-by #t-2qgove
// @tested-by #t-mmrsue
// @tested-by #t-rjz603
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const aOptions = faOptions( vsArg );
  if( aOptions === null ){
    fWriteErr( sUsage );
    return 2;
  }
  const { ConfigReader } = require( "./concord-config.js" );
  const { TreeReader, faModel } = require( "./spec-map.js" );
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){
    fWriteErr( "review-content: " + aRead.sProblem + "\n" );
    return 2;
  }
  const reader = new TreeReader( sDirRoot, aRead.aConfig, undefined );
  const aModel = faModel({
    sDirRoot, vaSpec: reader.fvaSpec(), vaTest: reader.fvaTest(),
    ...reader.faFilesRead(), vaRecord: reader.fvaRecord(),
    fbExists: ( sPath ) => reader.fbExists( sPath ), aFiles: reader,
    aObsInput: reader.faObservationInput(), aParseCache: reader.aParseCache
  });
  const vaCandidate = faCandidates( sDirRoot, aModel );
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

module.exports = { fzMain, faCandidates, fsReviewId, faOptions, fsClaimStorePath };
