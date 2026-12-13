"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsReviewId, fsEvidenceHash } = require( "./review-content-evidence.js" );

const fnCompare = ( sA, sB ) => sA < sB ? -1 : sA > sB ? 1 : 0;
const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

// @implements s-air9kq
// #im-a400817b
// @tested-by #it-zfaj1q
// @tested-by #ut-zmo6d5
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

// @implements s-hdc30x
// #im-00ab8418
// @tested-by #it-zfaj1q
// @tested-by #ut-hand8g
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

// @implements s-pdowp0
// @implements s-ahh18p
// @implements s-ieouo3
// @implements s-5ka78f
// @implements s-air9kq
// @implements s-hdc30x
// #im-65c8e97d
// @tested-by #it-gwkdk9
// @tested-by #it-zfaj1q
// @tested-by #ut-khbjdo
const faCandidates = ( sDirRoot, aModel, aDeps = {} ) => {
  const fContext = aDeps.faContext || faContext;
  const fRelationships = aDeps.faRelationships || faRelationships;
  const fReviewId = aDeps.fsReviewId || fsReviewId;
  const fEvidenceHash = aDeps.fsEvidenceHash || fsEvidenceHash;
  return aModel.vaMarker
    .filter(( aMarker ) => [ "s", "m" ].includes( aMarker.sType )
      && aMarker.sId !== null && !aMarker.bMalformed )
    .map(( aMarker ) => {
    const aContext = fContext( sDirRoot, aMarker );
    const aRelationships = fRelationships( aMarker, aModel );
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
    const sContentHash = fEvidenceHash( aReviewEvidence );
    return {
      id: fReviewId( aMarker, aReviewEvidence ),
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
};

module.exports = {
  faCandidates, faContext, faRelationships, fsReviewId, fsEvidenceHash
};
