"use strict";

const { faObservations } = require( "./observations.js" );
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
const { faAssignObservations } = require(
  "./observation-assignment-run.js"
);

const faKitForModel = ( reader ) => faCreateObservationAnalysis({
  faObservations,
  fvsKindForLines,
  fvaBlockForKind,
  fvtSpanForText,
  fbInSpan,
  fvnLineStart,
  fnLineAt,
  fsWords,
  fsTypeLine,
  fvsClassForFile: ( sPath, sText ) => {
    const aLanguage = reader.faLanguageForPath( sPath, sText );
    return aLanguage === null
      ? new Array( sText.length ).fill( "c" )
      : aLanguage.fvsClass( sPath, sText );
  }
}).faKitForModel;

// @implements s-a40yzg
// @implements s-e96112
// @implements s-k4mjac
// #im-952b5215
// @tested-by #it-scg6kw
// @tested-by #ut-nd7m01
const fvsLineAssignObservations = ( reader, aModel, minter ) => {
  const aFile = reader.faObservationFile();
  if( aFile === null ){ return []; }
  const aAssign = faAssignObservations(
    aFile,
    () => minter.fsId( "o" ),
    faKitForModel( reader )( aModel )
  );
  if( aAssign.bChanged ){ reader.fWriteAt( aFile.sPath, aAssign.sText ); }
  return aAssign.vsLine;
};

module.exports = { fvsLineAssignObservations };
