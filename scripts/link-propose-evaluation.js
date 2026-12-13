"use strict";

const { fsPosix } = require( "./spec-coverage-collect.js" );
const { faProposer, fzCompareMarker } = require(
  "./link-propose-report-shared.js"
);

const vcTopEvaluated = [ 1, 3, 5 ];

const fsPercent = ( c, cAll ) => (
  cAll === 0 ? "0.0" : ( 100 * c / cAll ).toFixed( 1 )
);

const favsPathForId = ( aModel ) => {
  const avsPath = new Map();
  aModel.aLines.vaImplements.forEach(( aRef ) => {
    const vsPath = avsPath.get( aRef.sId ) || [];
    const sPath = fsPosix( aRef.sPath );
    if( !vsPath.includes( sPath )){ vsPath.push( sPath );}
    avsPath.set( aRef.sId, vsPath );
  });
  return avsPath;
};

// @implements s-wr76ai
// @implements s-ffxkxt
// @implements s-h6zcx6
// @implements s-n1ht3r
// @implements s-k5ttgk
// #im-e1095318
// @tested-by #it-z0nm2n
// @tested-by #it-kakong
// @tested-by #it-47l5u1
// @tested-by #ut-qw3got
const fsEvaluation = ( reading, sPathSpec ) => {
  const avsPathForId = favsPathForId( reading.aModel );
  const vaMarker = reading.aModel.vaMarker
    .filter(( aMarker ) => sPathSpec === null || aMarker.sPath === sPathSpec )
    .filter(( aMarker ) => aMarker.sType === "s" && aMarker.sId !== null )
    .filter(( aMarker ) => avsPathForId.has( aMarker.sId ))
    .sort( fzCompareMarker );
  const proposer = faProposer( reading, vaMarker );
  const vsLine = [];
  const acWithin = new Map( vcTopEvaluated.map(( c ) => [ c, 0 ]));
  let cMissed = 0;
  vaMarker.forEach(( aMarker ) => {
    const vsPath = avsPathForId.get( aMarker.sId ).slice().sort();
    const vsRanked = proposer.fvaCandidate( aMarker, true )
      .map(( aCandidate ) => aCandidate.sPath );
    const vnRank = vsPath.map(( sPath ) => vsRanked.indexOf( sPath ) + 1 );
    vsLine.push([ aMarker.sId ].concat( vsPath.map(( sPath, n ) => (
      sPath + " " + ( vnRank[ n ] === 0 ? "missed" : vnRank[ n ])
    ))).join( "  " ));
    if( vnRank.includes( 0 )){ cMissed++;}
    vcTopEvaluated.forEach(( cTop ) => {
      if( vnRank.every(( nRank ) => nRank > 0 && nRank <= cTop )){
        acWithin.set( cTop, acWithin.get( cTop ) + 1 );
      }
    });
  });
  return vsLine.concat(
    [ "Evaluated: " + vaMarker.length + " statements" ],
    vcTopEvaluated.map(( cTop ) => (
      "Top " + cTop + ": " + acWithin.get( cTop ) + " ("
      + fsPercent( acWithin.get( cTop ), vaMarker.length ) + "%)"
    )),
    [ "Missed: " + cMissed + " ("
      + fsPercent( cMissed, vaMarker.length ) + "%)" ]
  ).join( "\n" ) + "\n";
};

module.exports = { fsEvaluation };
