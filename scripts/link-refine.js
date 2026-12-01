"use strict";

const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "./spec-map.js" );

const sLedger = ".concord/link-refinements.json";
// @implements s-ezrc0k@88a09f8
// @tested-by #t-9nj65t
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
// @implements s-b0zh9k@818eaad
// @tested-by #t-xquemh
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

// @implements s-vnyh3u@a87256c
// @tested-by #t-ygrkfw
const fnShardForReview = ( sReviewId, nFanout ) => {
  const sHash = crypto.createHash( "sha256" )
    .update( sReviewId, "utf8" ).digest( "hex" );
  return BigInt( "0x" + sHash ) % nFanout + 1n;
};

// @implements s-y2844l@aa8b776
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

// @implements s-fm7gwn@7832222
const fbInShard = ( aRef, aShard ) => aShard === null
  || fnShardForReview( aRef.sReviewId, aShard.nFanout )
    === aShard.nIndex;

// @implements s-xubr7e@b84b95c
// @implements s-ofjnmo@0fc5b3b
// @implements s-sqvdh9@886fac3
// @tested-by #t-9nj65t
// @tested-by #t-lu6h6d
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

// @implements s-dsknnx@5e2e77c
// @implements s-5ep1ix@351e0bf
// @implements s-zikeka@eadf8f9
// @tested-by #t-p5yma8
// @tested-by #t-ygrkfw
// @tested-by #t-3tk5hi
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

// @implements s-qz1b03@62ed634
// @tested-by #t-ib5c9j
// @tested-by #t-i6gi9h
// @tested-by #t-zz862h
const faLedger = ( sDirRoot ) => {
  const sPathLegacy = path.join( sDirRoot, sLedger );
  const sDirRecords = path.join( sDirRoot, ".concord", "link-refinements" );
  const vaReviewed = [];
  if( fs.existsSync( sPathLegacy )){
    let aData;
    try { aData = JSON.parse( fs.readFileSync( sPathLegacy, "utf8" )); }
    catch( e ){
      throw new Error( `${sLedger} is not valid JSON: ${e.message}` );
    }
    if( aData === null || typeof aData !== "object"
      || !Array.isArray( aData.vaReviewed )
      || aData.vaReviewed.some(( aEntry ) => (
        aEntry === null || typeof aEntry !== "object"
        || typeof aEntry.sReviewId !== "string"
        || aEntry.sDecision !== "keep"
      ))
    ){
      throw new Error( `${sLedger} has an invalid shape` );
    }
    vaReviewed.push( ...aData.vaReviewed );
  }
  if( fs.existsSync( sDirRecords )){
    if( !fs.statSync( sDirRecords ).isDirectory()){
      throw new Error( ".concord/link-refinements is not a directory" );
    }
    for( const sName of fs.readdirSync( sDirRecords ).sort()){
      if( !sName.endsWith( ".json" )){ continue;}
      const sReviewId = sName.slice( 0, -5 );
      let aEntry;
      try {
        aEntry = JSON.parse( fs.readFileSync(
          path.join( sDirRecords, sName ), "utf8"
        ));
      }
      catch( e ){
        throw new Error(
          `.concord/link-refinements/${sName} is not valid JSON: ${e.message}`
        );
      }
      if( !/^link-[0-9a-f]{16}$/.test( sReviewId )
        || aEntry === null || typeof aEntry !== "object"
        || aEntry.sReviewId !== sReviewId || aEntry.sDecision !== "keep"
      ){
        throw new Error( `.concord/link-refinements/${sName} has an invalid shape` );
      }
      vaReviewed.push( aEntry );
    }
  }
  return { sPathLegacy, sDirRecords,
    vaReviewed: Array.from(
      new Map( vaReviewed.map(( a ) => [ a.sReviewId, a ])).values()
    ) };
};

// @implements s-qz1b03@62ed634
// @implements s-5ti78o@db3f68c
const fWriteReviewed = ( aLedger, sReviewId ) => {
  fs.mkdirSync( aLedger.sDirRecords, { recursive: true });
  const sPath = path.join( aLedger.sDirRecords, sReviewId + ".json" );
  const sText = JSON.stringify({ sReviewId, sDecision: "keep" }, null, 2 ) + "\n";
  if( fs.existsSync( sPath )){
    if( fs.readFileSync( sPath, "utf8" ) === sText ){ return;}
    throw new Error( `.concord/link-refinements/${sReviewId}.json conflicts` );
  }
  const sTemp = sPath + "." + process.pid + ".tmp";
  fs.writeFileSync( sTemp, sText, { flag: "wx" });
  try { fs.renameSync( sTemp, sPath ); }
  catch( e ){
    if( e.code === "EEXIST" || e.code === "ENOTEMPTY" ){
      fs.rmSync( sTemp, { force: true });
      if( fs.readFileSync( sPath, "utf8" ) === sText ){ return;}
    }
    throw e;
  }
};

const fsMarkerText = ( aModel, sId ) => {
  const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
  return vaMarker.length === 1 ? vaMarker[ 0 ].sText : null;
};

// @implements s-x0ovxt@2274600
// @implements s-huxyy0@1cd40d0
// @tested-by #t-3tk5hi
// @tested-by #t-c41xhe
// @tested-by #t-9nj65t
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

const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
  const sConcord = fsConcordCommand( sDirRoot );
  // @implements s-7q4zt1@592d734
  // @tested-by #t-ka0k58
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
  const aShard = bHasShard && vsArg[ nShardStart ] === "--shard"
    ? faShardParsed( vsArg[ nShardStart + 1 ] )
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
    // @implements s-w8ivpb@ffb0e3a
    // @tested-by #t-cutbt9
    fWriteErr( `concord migrate link-refine: ${aContext.sProblem}\n` ); return 2;
  }
  let aLedger;
  try { aLedger = faLedger( sDirRoot ); }
  catch( e ){
    fWriteErr( `concord migrate link-refine: ${e.message}\n` ); return 1;
  }
  const vaCandidateAll = fvaCandidate( aContext.aModel );
  // @implements s-syibma@cf748af
  // @tested-by #t-ygrkfw
  const vaCandidate = vaCandidateAll.filter(( aEntry ) => fbInShard(
    aEntry, aShard
  ));
  const asCurrent = new Set();
  const asLedgerIds = new Set( aLedger.vaReviewed
    .map(( aEntry ) => aEntry.sReviewId ));
  const asReviewed = new Set();
  for( const aEntry of vaCandidateAll ){
    asCurrent.add( aEntry.sReviewId );
    asCurrent.add( aEntry.sLegacyReviewId );
    if( asLedgerIds.has( aEntry.sReviewId )
      || asLedgerIds.has( aEntry.sLegacyReviewId )){
      asReviewed.add( aEntry.sReviewId );
    }
  }
  const vaStale = aLedger.vaReviewed.filter(( aEntry ) => (
    !asCurrent.has( aEntry.sReviewId )
  ));
  const vaOpenAll = vaCandidateAll.filter(( aEntry ) => (
    !asReviewed.has( aEntry.sReviewId )
  ));
  const vaOpen = vaCandidate.filter(( aEntry ) => (
    !asReviewed.has( aEntry.sReviewId )
  ));
  // @implements s-0ueftg@99306dc
  // @implements s-6bdb49@d9c69ef
  if( sAction === "--count" ){
    fWrite( String( vaOpen.length ) + "\n" ); return 0;
  }
  if( sAction === "--mark" ){
    // @implements s-ggr18u@4828ae1
    const aCandidate = vaCandidateAll.find(( aEntry ) => (
      aEntry.sReviewId === vsArg[ 1 ]
      || aEntry.sLegacyReviewId === vsArg[ 1 ]
    ));
    if( aCandidate === undefined ){
      fWriteErr( `concord migrate link-refine: no current candidate ${vsArg[ 1 ]}\n` );
      return 1;
    }
    if( !aCandidate.bFileWide || aCandidate.sReason !== null ){
      const sRelationship = aCandidate.sKind === "tested-by"
        ? "an invalid tested-by" : "an invalid or scoped";
      fWriteErr( `concord migrate link-refine: cannot keep ${sRelationship}`
        + " relationship; correct or remove it first\n" );
      return 1;
    }
    // @implements s-wvxc6z@b523800
    if( !fbInShard( aCandidate, aShard )){
      fWriteErr( `concord migrate link-refine: candidate ${vsArg[ 1 ]}`
        + ` is not assigned to shard ${aShard.sValue}\n` );
      return 1;
    }
    if( !asReviewed.has( aCandidate.sReviewId )){
      try { fWriteReviewed( aLedger, aCandidate.sReviewId ); }
      catch( e ){
        fWriteErr( `concord migrate link-refine: ${e.message}\n` ); return 1;
      }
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
    // @implements s-5ba7j5@a841210
    fWrite( JSON.stringify({
      marked: vsArg[ 1 ], decision: "keep",
      remaining_count: vaRemaining.length,
      file_remaining_count: nFileRemaining,
      file_complete: bFileComplete,
      next_command: fsNextCommand( sConcord, aShard, bFileComplete ),
      instructions: bFileComplete
        ? "This is the last open link in this file. Run `next_command`; it runs `concord diagnostics` before requesting another candidate."
        : "This candidate remains file-wide. Run `next_command` to continue reviewing the queue."
    }) + "\n" );
    return 0;
  }
  // @implements s-6s6cvb@82b0976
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
  const aCandidate = vaOpen[ 0 ];
  const sPathCandidate = aCandidate.sPathCode || aCandidate.sPath;
    const nFileRemaining = vaOpenAll.filter(( aEntry ) => (
      aEntry.sReviewId !== aCandidate.sReviewId
      && ( aEntry.sPathCode || aEntry.sPath ) === sPathCandidate
    )).length;
  const bFileComplete = nFileRemaining === 0;
  // @implements s-huxyy0@1cd40d0
  fWrite( JSON.stringify({ available: true,
    shard: aShard === null ? null : aShard.sValue,
    remaining_count: vaOpen.length - 1,
    file_remaining_count: nFileRemaining,
    file_complete: bFileComplete,
    next_command: fsNextCommand( sConcord, aShard, bFileComplete ),
    stale_review_ids: vaStale.map(( aEntry ) => aEntry.sReviewId ),
    candidate: faReviewContext( aContext.aModel, aCandidate, bFileComplete ) }) + "\n" );
  return 0;
};

module.exports = { fzMain, fsReviewId, fvaCandidate, faReviewContext };
