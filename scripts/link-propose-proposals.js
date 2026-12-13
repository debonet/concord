"use strict";

const { faProposer } = require( "./link-propose-report-shared.js" );

const fsRef = ( aMarker ) => (
  ( aMarker.sId || "placeholder" )
);

const fsLineCoverage = ( aMeasurement ) => (
  aMeasurement === null
    ? "# coverage: none read"
    : "# coverage: " + aMeasurement.sGranularity + " granularity, revision "
      + String( aMeasurement.sRevision || "unknown" ).slice( 0, 7 )
);

const fsLineStmt = ( aMarker, bUntested, bNone ) => [
  "#", fsRef( aMarker ), "hash=" + aMarker.sHash,
  aMarker.sPath + ":" + aMarker.nLine
].concat(
  bUntested ? [ "untested" ] : [],
  bNone ? [ "none" ] : [],
  [ aMarker.sText ]
).join( " " );

const fsLineCandidate = ( aMarker, aCandidate ) => [
  "?", fsRef( aMarker ), "hash=" + aMarker.sHash, aCandidate.sPath,
  aCandidate.rScore.toFixed( 2 )
].concat( aCandidate.vsEvidence ).join( " " );

const fsLineSummary = ( c, cWith ) => (
  "# Proposals: " + c + " statements, " + cWith + " with candidates, "
  + ( c - cWith ) + " without"
);

const fvaCandidateFor = ( proposer, aMarker ) => (
  aMarker.sId === null ? [] : proposer.fvaCandidate( aMarker, false )
);

// @implements s-f19xqa
// @implements s-1ihvga
// @implements s-lnre2x
// @implements s-2m8vjr
// @implements s-ibre86
// @implements s-ae8jdy
// @implements s-577ckm
// @implements s-gbgn3f
// @implements s-48f05a
// #im-6c702c37
// @tested-by #ut-34bfvg
// @tested-by #it-cse67v
// @tested-by #ut-bh0h29
// @tested-by #ut-z4gh4a
// @tested-by #ut-2cgz9d
const fsProposals = ( reading, vaMarker, fvaShown ) => {
  const proposer = faProposer( reading, vaMarker );
  const vsLine = [ fsLineCoverage( reading.faMeasurement()) ];
  let c = 0;
  let cWith = 0;
  vaMarker.forEach(( aMarker ) => {
    const vaCandidate = fvaShown( fvaCandidateFor( proposer, aMarker ));
    if( vaCandidate === null ){ return;}
    c++;
    if( vaCandidate.length > 0 ){ cWith++;}
    vsLine.push( fsLineStmt(
      aMarker, proposer.fbUntested( aMarker ), vaCandidate.length === 0
    ));
    vaCandidate.forEach(( aCandidate ) => vsLine.push(
      fsLineCandidate( aMarker, aCandidate )
    ));
  });
  return vsLine.concat( fsLineSummary( c, cWith )).join( "\n" ) + "\n";
};

module.exports = { fsProposals };
