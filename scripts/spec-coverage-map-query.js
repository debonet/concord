"use strict";

const { fbCovered } = require( "./spec-coverage-review.js" );
const { fsSid, fvaMarkerBeneath } = require( "./spec-coverage-map-statement.js" );
const {
  fsMarkStale, fsPlaceRegion, fvsLineAttribution,
  fvsLineHeader, fsHeading
} = require( "./spec-coverage-map-report.js" );

// @implements s-2ievqg
// #im-07d4e06d
// @tested-by #ut-thjc53
class Interner {
  constructor(){
    this.anForX = new Map();
    this.vx = [];
  }

  fn( x ){
    if( !this.anForX.has( x )){
      this.anForX.set( x, this.vx.length );
      this.vx.push( x );
    }
    return this.anForX.get( x );
  }
}

// @implements s-2ievqg
// @implements s-4ppmq1
// #im-7570c9f2
// @tested-by #it-mxggnu
// @tested-by #it-rn1tjl
// @tested-by #it-lj2q22
// @tested-by #it-5cf0yi
// @tested-by #ut-ill9qz
const faMapFile = ( aMap ) => {
  const internTest = new Interner();
  const internAttribution = new Interner();
  const vaRegion = aMap.vaRegion.map(( aRegion ) => ({
    sPath: aRegion.sPath,
    nFirst: aRegion.nFirst,
    nLast: aRegion.nLast,
    bStale: aRegion.bStale,
    nAttribution: internAttribution.fn( aRegion.aAttribution )
  }));
  const vaAttribution = internAttribution.vx.map(( aAttribution ) => ({
    vnTest: aAttribution.vsTest.map(( sTest ) => internTest.fn( sTest )),
    vsTestTag: aAttribution.vsTestTag,
    vsIdStmt: aAttribution.vsIdStmt,
    vsOwner: aAttribution.vsOwner
  }));
  return {
    sGranularity: aMap.aMeasurement.sGranularity,
    sRevision: aMap.aMeasurement.sRevision,
    bDirty: aMap.aMeasurement.bDirty,
    sTime: aMap.aMeasurement.sTime,
    vsTest: internTest.vx,
    vaTestUnit: aMap.vaUnit.map(( aUnit ) => ({
      sTag: aUnit.sTag,
      sKind: aUnit.sKind,
      sPathTest: aUnit.sPathTest,
      nSourceLine: aUnit.aCall === null ? null : aUnit.aCall.nLine + 1
    })),
    vaAttribution,
    vaRegion
  };
};

// @implements s-2ievqg
// #im-71dc4d0f
// @tested-by #ut-gd5hq2
const fsFile = ( aMap, sPath ) => {
  const vaRegion = aMap.vaRegion.filter(( aRegion ) => (
    aRegion.sPath === sPath
  ));
  const vsLine = fvsLineHeader( aMap.aMeasurement ).slice( 0, 1 ).concat(
    sPath + fsMarkStale( aMap, sPath )
  );
  if( aMap.aMeasurement.aFile[ sPath ] === undefined ){
    return vsLine.concat( "  not in the last measurement" ).join( "\n" ) + "\n";
  }
  return vsLine.concat( vaRegion.flatMap(( aRegion ) => [
    "  " + aRegion.nFirst + "-" + aRegion.nLast + "  " + aRegion.sHash
    + ( fbCovered( aRegion ) ? "" : "  uncovered" )
  ].concat( fvsLineAttribution( aRegion, "    " )))).join( "\n" ) + "\n";
};

module.exports = { Interner, faMapFile, fsFile, fsSid, fvaMarkerBeneath };
