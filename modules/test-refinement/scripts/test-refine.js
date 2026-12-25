// @follows g-9oairi@c2a5938
// @follows g-apg0af@7eb220b
// @follows g-guwa0x@4b779e3
// @follows g-ardoie@9d61865
// @follows g-w33h0o@58a7e80
// @follows g-jg8wve@23ec2a9
// @follows g-gzwup4@de19b10
// @follows g-2o6dic@3c837a4
// @follows g-mxnv5l@ec78eb1
"use strict";

const fs = require( "fs" );
const crypto = require( "crypto" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );

// @implements s-9s9ypf
// #im-15698f8b
// @tested-by #it-5b01wv
// @tested-by #ut-1yde8j
const vaChecklist = [
  "expected behavior for valid inputs",
  "expected failure or rejection",
  "malformed, unexpected, boundary, and missing inputs",
  "state changes, side effects, persistence, and repeated calls or idempotence",
  "error propagation and useful diagnostics",
  "unavailable, failing, or slow dependencies, including timeout and retry behavior when defined",
  "ordering, concurrency, and race behavior when callers can overlap or order matters",
  "cleanup, cancellation, and resource release when resources are acquired",
  "compatibility and round-trip behavior when formats or public interfaces require it",
  "authorization, isolation, and security boundaries when behavior crosses a trust boundary"
];

const fsConcordCommand = ( sDirRoot ) => {
  try{
    const aPackage = JSON.parse( fs.readFileSync(
      path.join( sDirRoot, "package.json" ), "utf8"
    ));
    return aPackage.name === "@debonet/concord"
      ? "bin/concord" : "concord";
  }
  catch( e ){ return "concord";}
};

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

const fsRegionKey = ( aRef ) => JSON.stringify([
  aRef.sPathCode || aRef.sPath,
  aRef.nSourceStartLine,
  aRef.nSourceEndLine
]);

// @implements s-t0cf5b
// @tested-by #ut-4kvf1l
// #im-7f7a5a84
const fsReviewId = ( aCandidate ) => "test-"
  + crypto.createHash( "sha256" ).update(JSON.stringify([
    aCandidate.code_file,
    aCandidate.first_line,
    aCandidate.last_line,
    aCandidate.implemented_statements.map(( aStmt ) => aStmt.id ).sort()
  ]), "utf8" ).digest( "hex" ).slice( 0, 16 );

const fnShardForReview = ( sReviewId, nFanout ) => {
  const sHash = crypto.createHash( "sha256" )
    .update( sReviewId, "utf8" ).digest( "hex" );
  return BigInt( "0x" + sHash ) % nFanout + 1n;
};

const fsMarkerText = ( aModel, sId ) => {
  const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
  return vaMarker.length === 1 ? vaMarker[ 0 ].sText : null;
};

const faStatement = ( aModel, sId ) => {
  const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
  const aMarker = vaMarker.length === 1 ? vaMarker[ 0 ] : null;
  return aMarker === null ? { id: sId, text: null, file: null, line: null }
    : { id: sId, text: fsMarkerText( aModel, sId ),
      file: aMarker.sPath, line: aMarker.nLine };
};

const fsLines = ( sText, nFirst, nEnd ) => sText.split( "\n" )
  .slice( Math.max( 0, nFirst - 1 ), Math.max( nFirst - 1, nEnd - 1 ))
  .join( "\n" );

const fsIdentityStatus = ( aCall ) => aCall.vaIdentity.length === 0
  ? "missing"
  : aCall.vaIdentity.length === 1 && aCall.vaIdentity[ 0 ].bWell
    && aCall.sUnitId !== null ? "valid" : "invalid";

// @implements s-lw15dh
// @implements s-hwbgwq
// @implements s-dsl00i
// #im-140cf614
// @tested-by #ut-6p420r
// @tested-by #it-87ox3z
// @tested-by #ut-vkok95
const fvaCandidate = ( aModel ) => {
  const maMissingByRegion = new Map();
  aModel.aLines.vaNoTestUnit.forEach(( aImpl ) => {
    if( aImpl.sId === null ){ return;}
    const sKey = fsRegionKey( aImpl );
    const vaMissing = maMissingByRegion.get( sKey ) || [];
    vaMissing.push( aImpl );
    maMissingByRegion.set( sKey, vaMissing );
  });

  const vaCandidate = Array.from( maMissingByRegion.values()).map(( vaMissing ) => {
    const aFirst = vaMissing[ 0 ];
    const sCodeFile = aFirst.sPathCode || aFirst.sPath;
    const sRegionKey = fsRegionKey( aFirst );
    const vaImpl = aModel.aLines.vaImplements.filter(( aImpl ) => (
      fsRegionKey( aImpl ) === sRegionKey && aImpl.sId !== null
    ));
    const asImplemented = new Set( vaImpl.map(( aImpl ) => aImpl.sId ));
    const asMissing = new Set( vaMissing.map(( aImpl ) => aImpl.sId ));
    const vaStatements = Array.from( asImplemented )
      .sort().map(( sId ) => faStatement( aModel, sId ));
    const vaMissingStatements = Array.from( asMissing )
      .sort().map(( sId ) => faStatement( aModel, sId ));
    const aCodeFile = aModel.vaCode.find(( aFile ) => aFile.sPath === sCodeFile );
    const aCandidate = {
      code_file: sCodeFile,
      scope: aFirst.bFileWide ? "file-wide" : "source-region",
      first_line: aFirst.nSourceStartLine,
      last_line: Math.max( aFirst.nSourceStartLine,
        aFirst.nSourceEndLine - 1 ),
      implemented_statements: vaStatements,
      uncovered_statements: vaMissingStatements,
      source: aCodeFile === undefined ? "" : fsLines(
        aCodeFile.sText, aFirst.nSourceStartLine, aFirst.nSourceEndLine
      )
    };

    aCandidate.candidate_test_units = aModel.vaTestParsed.flatMap(( aTest ) => (
      aTest.vaCall.filter(( aCall ) => aCall.sKind === "test"
        && aCall.vaStmt.some(( aStmt ) => asImplemented.has( aStmt.sId )))
        .map(( aCall ) => ({
          target: fsIdentityStatus( aCall ) === "valid"
            ? `#${aCall.sUnitId}` : null,
          identity_status: fsIdentityStatus( aCall ),
          test_kind: fsIdentityStatus( aCall ) === "valid"
            ? aCall.sTestKind : null,
          file: aTest.sPath,
          first_line: aCall.nFirstLine,
          last_line: aCall.nLastLine,
          source: fsLines( aTest.sText, aCall.nFirstLine, aCall.nLastLine + 1 ),
          proves: aCall.vaStmt.filter(( aStmt ) => asImplemented.has( aStmt.sId ))
            .map(( aStmt ) => faStatement( aModel, aStmt.sId ))
        }))
    ));
    aCandidate.review_id = fsReviewId( aCandidate );
    return aCandidate;
  });
  return vaCandidate.sort(( aA, aB ) => (
    aA.code_file.localeCompare( aB.code_file )
    || aA.first_line - aB.first_line
    || aA.review_id.localeCompare( aB.review_id )
  ));
};

// @implements s-dinlgw
// #im-9cc2b336
// @tested-by #ut-t1y97c
// @tested-by #it-87ox3z
const fsNextCommand = ( sConcord, aShard, bFileComplete ) => {
  const sShard = aShard === null ? "" : ` --shard ${aShard.sValue}`;
  const sNext = `${sConcord} migrate test-refine --next${sShard}`;
  return bFileComplete ? `${sConcord} diagnostics && ${sNext}` : sNext;
};

// @implements s-m8rxw7
// @implements s-tn5eaa
// @implements s-3hllks
// @implements s-3flano
// @implements s-q45siv
// @implements s-jzskz4
// #im-959d7308
// @tested-by #ut-71j23b
// @tested-by #it-5b01wv
const faPublicCandidate = ( aCandidate, vaChecklist, nRemaining,
  nFileRemaining, aShard, sConcord ) => {
  const bFileComplete = nFileRemaining === 0;
  return {
    available: true,
    candidate: aCandidate,
    remaining_count: nRemaining,
    file_remaining_count: nFileRemaining,
    file_complete: bFileComplete,
    checklist: vaChecklist,
    instructions: "Inspect the specification, code, and test bodies. "
      + "A matching @proves link alone does not establish behavioral coverage. "
      + "Before adding test links, confirm that the region is cohesive and "
      + "that its specified behavior is verified by the supplied test units "
      + "collectively. Multiple units may cover different branches of one "
      + "cohesive behavior; link each relevant unit. If the region spans "
      + "independent functions or behaviors, split the @implements groups "
      + "into cohesive regions, run diagnostics, and fetch fresh candidates. "
      + "Never close a broad region with tests that cover only separate "
      + "pieces of independent behavior. "
      + "Reuse a test only when it exercises the behavior; otherwise add or "
      + "strengthen tests, ensure their @proves links are accurate, and add "
      + "a region-scoped @tested-by link to each verifying unit test. Use "
      + "#ut- only when a test verifies exactly one implementation region in "
      + "one module; use #it- when it intentionally spans regions or modules. "
      + "Integration tests and unclassified legacy test units may be inspected "
      + "as evidence, but neither can close a missing-unit-test candidate; "
      + "only a valid #ut- test that proves every implemented statement can "
      + "close it. "
      + "Give every new test its stable identity. If a test has no identity, "
      + "add the matching {#ut-?} or {#it-?} placeholder, run concord remap, "
      + "and use the assigned id; never guess a legacy test's kind. Do not "
      + "edit specifications. If the contract is unclear, stop and report it. "
      + ( bFileComplete
        ? "This is the last open region in this file; run next_command, which "
          + "runs diagnostics before requesting another candidate."
        : "Run next_command after finishing this region." ),
    next_command: fsNextCommand( sConcord, aShard, bFileComplete )
  };
};

// @implements s-yvj3ha
// @implements s-ll0bzw
// @implements s-tjult6
// @implements s-yedf9w
// @implements s-3ofgzv
// @implements s-ww297v
// #im-b02394e8
// @tested-by #it-5b01wv
// @tested-by #it-pf2jqt
// @tested-by #ut-5cf5tq
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
  const sConcord = fsConcordCommand( sDirRoot );
  const sUsage = "usage: concord migrate test-refine --count [--shard <index>/<fanout>]"
    + " | --next [--shard <index>/<fanout>]\n";
  const sAction = vsArg[ 0 ];
  if(( sAction !== "--count" && sAction !== "--next" )
    || ( vsArg.length !== 1 && vsArg.length !== 3 )
    || ( vsArg.length === 3 && vsArg[ 1 ] !== "--shard" )
  ){
    fWriteErr( sUsage ); return 2;
  }
  const aShard = vsArg.length === 3 ? faShardParsed( vsArg[ 2 ] ) : null;
  if( vsArg.length === 3 && aShard === null ){
    fWriteErr( sUsage ); return 2;
  }
  const aContext = faContextModel( sDirRoot );
  if( aContext.sProblem !== null ){
    fWriteErr( `concord migrate test-refine: ${aContext.sProblem}\n` ); return 2;
  }
  const vaCandidate = fvaCandidate( aContext.aModel );
  const vaOpen = aShard === null ? vaCandidate : vaCandidate.filter(( aEntry ) => (
    fnShardForReview( aEntry.review_id, aShard.nFanout ) === aShard.nIndex
  ));
  if( sAction === "--count" ){
    fWrite( String( vaOpen.length ) + "\n" ); return 0;
  }
  if( vaOpen.length === 0 ){
    fWrite( JSON.stringify({ available: false,
      message: "No uncovered implementation regions remain in this queue.",
      shard: aShard === null ? null : aShard.sValue,
      remaining_count: 0,
      next_command: null }) + "\n" );
    return 0;
  }
  const aCandidate = vaOpen[ 0 ];
  const nFileRemaining = vaCandidate.filter(( aEntry ) => (
    aEntry.review_id !== aCandidate.review_id
      && aEntry.code_file === aCandidate.code_file
  )).length;
  fWrite( JSON.stringify( faPublicCandidate(
    aCandidate, vaChecklist, vaOpen.length - 1, nFileRemaining,
    aShard, sConcord
  )) + "\n" );
  return 0;
};

module.exports = {
  fzMain, fvaCandidate, fsReviewId, fsNextCommand, faPublicCandidate,
  vaChecklist
};
