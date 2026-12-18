"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsHashForRegion } = require( "./spec-coverage-measure.js" );
const {
  sVerdictMissing, sVerdictUnspecified, faEntryForLine, fvaEntryForReview
} = require( "./spec-coverage-review-parser.js" );

// @implements s-ba6b5c
// #im-db496d24
// @tested-by #it-qqyp2m
// @tested-by #it-zrcwma
// @tested-by #ut-e7c5rw
const fnFirstForEntry = ( vsLine, aEntry ) => {
  const cLine = aEntry.nLast - aEntry.nFirst + 1;
  const fbAt = ( nFirst ) => (
    nFirst >= 1
    && nFirst + cLine - 1 <= vsLine.length
    && fsHashForRegion( vsLine, nFirst, nFirst + cLine - 1 ) === aEntry.sHash
  );
  if( fbAt( aEntry.nFirst )){ return aEntry.nFirst;}
  let nBest = null;
  for( let n = 1; n + cLine - 1 <= vsLine.length; n++ ){
    const bCloser = nBest === null
      || Math.abs( n - aEntry.nFirst ) < Math.abs( nBest - aEntry.nFirst );
    if( bCloser && fbAt( n )){ nBest = n;}
  }
  return nBest;
};

const fbOverlaps = ( aRegion, nFirst, nLast ) => (
  aRegion.nFirst <= nLast && aRegion.nLast >= nFirst
);

const fbCovered = ( aRegion ) => aRegion.vnUnit.length > 0;

const fbProving = ( aRegion ) => aRegion.vsIdStmt.length > 0;

// @implements s-vqckkr
// @implements s-2ggdsa
// #im-b2d8585d
// @tested-by #ut-0nzfj9
// @tested-by #it-bz9rc6
const fbDischarging = ( aEntry, aRegion ) => (
  aEntry.sVerdict === sVerdictMissing
    ? fbCovered( aRegion )
    : fbProving( aRegion )
);

// @implements s-ba6b5c
// @implements s-jr9fxe
// @implements s-2ggdsa
// #im-c5e61dce
// @tested-by #ut-d6me9u
// @tested-by #it-qqyp2m
// @tested-by #it-zrcwma
// @tested-by #it-bz9rc6
// @tested-by #it-36p34n
const faEntryResolved = ( aEntry, aMap ) => {
  const aFile = aMap.aMeasurement.aFile[ aEntry.sPath ];
  const nFirst = aFile === undefined
    ? null
    : fnFirstForEntry( aFile.sText.split( "\n" ), aEntry );
  if( nFirst === null ){ return { ...aEntry, sState: "stale", vaRegion: []};}
  const nLast = nFirst + aEntry.nLast - aEntry.nFirst;
  const vaRegion = aMap.vaRegion.filter(( aRegion ) => (
    aRegion.sPath === aEntry.sPath && fbOverlaps( aRegion, nFirst, nLast )
  ));
  if( vaRegion.length === 0 ){ return { ...aEntry, sState: "stale", vaRegion };}
  const bDischarged = vaRegion.some(( aRegion ) => (
    fbDischarging( aEntry, aRegion )
  ));
  return { ...aEntry, sState: bDischarged ? "discharged" : "live", vaRegion };
};

class ReviewReader {
  constructor( sDirRoot, sPathReview ){
    this.sPath = path.join( sDirRoot, sPathReview );
  }

  fsText(){
    try{ return fs.readFileSync( this.sPath, "utf8" );}
    catch( xErr ){ return null;}
  }
}

// @implements s-jr9fxe
// @implements s-y4mlwx
// @implements s-kp5fav
// #im-cea64b43
// @tested-by #it-5axkux
// @tested-by #ut-u9mag4
const faReview = ( sText, aMap, sPathReview ) => {
  const vaEntry = sText === null ? [] : fvaEntryForReview( sText );
  const vaResolved = vaEntry
    .filter(( aEntry ) => !aEntry.bMalformed )
    .map(( aEntry ) => faEntryResolved( aEntry, aMap ));
  const aentryForRegion = new Map();
  vaResolved
    .filter(( aEntry ) => aEntry.sState === "live" )
    .forEach(( aEntry ) => aEntry.vaRegion.forEach(( aRegion ) => {
      if( !aentryForRegion.has( aRegion )){
        aentryForRegion.set( aRegion, aEntry );
    }}));
  return {
    sPath: sPathReview,
    bAbsent: sText === null,
    aentryForRegion,
    vaMalformed: vaEntry.filter(( aEntry ) => aEntry.bMalformed ),
    vaStale: vaResolved.filter(( aEntry ) => aEntry.sState === "stale" ),
    vaDischarged: vaResolved.filter(( aEntry ) => (
      aEntry.sState === "discharged"
    ))
  };
};

// @implements s-vqckkr
// #im-9c195be0
// @tested-by #ut-qeuvzx
// @tested-by #it-0ulmzt
// @tested-by #it-uucfcw
const fsVerdictFor = ( aReview, aRegion ) => {
  const aEntry = aReview.aentryForRegion.get( aRegion );
  return aEntry === undefined ? null : aEntry.sVerdict;
};

module.exports = {
  sVerdictMissing,
  sVerdictUnspecified,
  faEntryForLine,
  fvaEntryForReview,
  faEntryResolved,
  ReviewReader,
  faReview,
  fsVerdictFor,
  fbCovered,
  fbProving,
  fbDischarging
};
