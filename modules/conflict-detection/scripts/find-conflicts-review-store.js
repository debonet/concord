"use strict";

const fs = require( "fs" );
const path = require( "path" );

const asStatus = new Set([ "new", "open", "resolved", "incorrect" ]);
const reConflictId = /^conflict-[a-f0-9]{16}$/;
const sReviewFile = "spec-conflicts.json";

// @implements s-namloz
// #im-164c7342
// @tested-by #it-1pueon
// @tested-by #ut-awhk8s
const fbValidRecord = ( aRecord ) => (
  aRecord !== null && typeof aRecord === "object"
  && reConflictId.test( aRecord.id ) && asStatus.has( aRecord.status )
  && Number.isFinite( aRecord.score ) && aRecord.score >= 0
  && aRecord.score <= 1
  && [ aRecord.first, aRecord.second ].every(( aClaim ) => (
    aClaim !== null && typeof aClaim === "object"
    && typeof aClaim.statement_id === "string"
    && typeof aClaim.path === "string"
    && Number.isInteger( aClaim.line ) && aClaim.line > 0
    && typeof aClaim.text === "string"
  ))
  && Array.isArray( aRecord.shared_terms )
  && aRecord.shared_terms.every(( sTerm ) => typeof sTerm === "string" )
  && ( aRecord.shared_anchors === undefined || (
    aRecord.shared_anchors !== null && typeof aRecord.shared_anchors === "object"
    && Array.isArray( aRecord.shared_anchors.implementation_files )
    && aRecord.shared_anchors.implementation_files.every(( sPath ) => typeof sPath === "string" )
    && Array.isArray( aRecord.shared_anchors.test_units )
    && aRecord.shared_anchors.test_units.every(( aUnit ) => (
      aUnit !== null && typeof aUnit.path === "string"
      && Number.isInteger( aUnit.line ) && aUnit.line > 0
    ))
  ))
  && typeof aRecord.possible_issue === "string"
  && ( aRecord.last_reviewed_at === undefined || (
    typeof aRecord.last_reviewed_at === "string"
    && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test( aRecord.last_reviewed_at )
    && !Number.isNaN( Date.parse( aRecord.last_reviewed_at ))
    && new Date( aRecord.last_reviewed_at ).toISOString() === aRecord.last_reviewed_at
  ))
);

// @implements s-5mgaed
// @implements s-auhz9l
// #im-14e48f38
// @tested-by #it-mu1aqy
// @tested-by #ut-wnqode
const faReadReview = ( sDirRoot ) => {
  const sPath = path.join( sDirRoot, sReviewFile );
  if( !fs.existsSync( sPath )){ return { sProblem: null, aReview: { version: 1, conflicts: [] }};}
  let aReview;
  try {
    aReview = JSON.parse( fs.readFileSync( sPath, "utf8" ));
  } catch( e ){
    return { sProblem: `${sReviewFile} is not valid JSON: ${e.message}` };
  }
  if(
    aReview === null || typeof aReview !== "object" || aReview.version !== 1
    || !Array.isArray( aReview.conflicts )
    || !aReview.conflicts.every( fbValidRecord )
    || new Set( aReview.conflicts.map(( aRecord ) => aRecord.id )).size
      !== aReview.conflicts.length
  ){
    return { sProblem: `${sReviewFile} has an unsupported or invalid format` };
  }
  return { sProblem: null, aReview };
};

// @implements s-auhz9l
// @tested-by #ut-m74n48
// #im-5029b355
const fzWriteReview = ( sDirRoot, aReview ) => {
  const sPath = path.join( sDirRoot, sReviewFile );
  const sTempPath = sPath + ".tmp-" + process.pid;
  try {
    fs.writeFileSync( sTempPath, JSON.stringify( aReview, null, 2 ) + "\n" );
    fs.renameSync( sTempPath, sPath );
    return null;
  } catch( e ){
    try { fs.unlinkSync( sTempPath );} catch( eCleanup ){}
    return `${sReviewFile} could not be written: ${e.message}`;
  }
};

module.exports = { asStatus, reConflictId, fbValidRecord, faReadReview, fzWriteReview };
