"use strict";

const { faModel } = require( "./relationship-index.js" );
const { faInputForReader } = require( "./project-source-assembly.js" );
const { faObservations } = require( "./observations.js" );
const { faSidObservation } = require( "./observation-query.js" );
const { faRoots, fasIdProved } = require( "./specification-roots.js" );
const { faCreateObservationAnalysis } = require(
  "./observation-analysis.js"
);
const {
  fvsKindForLines, fvaBlockForKind, fvtSpanForText, fbInSpan
} = require( "./artifact-markdown-structure.js" );
const { fvnLineStart, fnLineAt, fsWords } = require(
  "./source-text-utilities.js"
);
const { fsTypeLine } = require( "./artifact-reference-syntax.js" );
const { faCreateLanguageRegistry } = require( "./language-registry.js" );

const { faObservationsForModel, faKitForModel } =
  faCreateObservationAnalysis({
    faObservations,
    fvsKindForLines,
    fvaBlockForKind,
    fvtSpanForText,
    fbInSpan,
    fvnLineStart,
    fnLineAt,
    fsWords,
    fsTypeLine,
    fvsClassForFile: faCreateLanguageRegistry({}).fvsClassForFile
  });

// @implements s-g0kwig
// #im-2175c8c2
// @tested-by #ut-19yx4c
// @tested-by #ut-u1ywx1
const fzSidObservation = ( reader, sId, fWrite, fWriteErr ) => {
  const aModel = faModel( faInputForReader( reader, reader.fvaSpec()));
  const fbSatisfied = faRoots(
    aModel, fasIdProved( aModel )
  ).fbSatisfied;
  const aKit = faKitForModel( aModel, fbSatisfied );
  const aObservations = faObservationsForModel( aModel, fbSatisfied );
  const aSid = faSidObservation( aObservations, sId, aKit );
  if( aSid.sErr !== null ){
    fWriteErr( aSid.sErr );
    return 1;
  }
  fWrite( aSid.sOut );
  return 0;
};

module.exports = { fzSidObservation };
