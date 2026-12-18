"use strict";

const sMarkStale = "  [stale measurement]";

// @implements s-5d2c66
// #im-b2f10031
// @tested-by #ut-916is1
// @tested-by #it-ucyuaj
const fsMarkStale = ( aMap, xPath ) => {
  if( typeof xPath !== "string" ){ return xPath.bStale ? sMarkStale : "";}
  return aMap.absStale.get( xPath ) === false ? "" : sMarkStale;
};

const fsPlaceRegion = ( aRegion ) => (
  aRegion.sPath + ":" + aRegion.nFirst + "-" + aRegion.nLast
);

const fvsLineAttribution = ( aRegion, sIndent ) => [
  [ "test", aRegion.vsTest ],
  [ "statement", aRegion.vsIdStmt ],
  [ "owner spec", aRegion.vsOwner ]
].flatMap(( tList ) => tList[ 1 ].map(( s ) => (
  sIndent + tList[ 0 ] + "  " + s
)));

const fsHeading = ( sTitle, c ) => sTitle + " (" + c + "):";

const fvsLineHeader = ( aMeasurement ) => [
  "granularity: " + aMeasurement.sGranularity + " — "
  + ({
    test: "a line executed outside any one test is attributed to every test "
      + "in its file",
    file: "a line is attributed to every test in each file that executed it"
  })[ aMeasurement.sGranularity ],
  "revision: " + aMeasurement.sRevision
  + "  dirty: " + ( aMeasurement.bDirty ? "yes" : "no" )
  + "  measured: " + aMeasurement.sTime
].concat( Object.entries( aMeasurement.aSuite ).map(( tSuite ) => (
  tSuite[ 0 ] + " suite: " + tSuite[ 1 ].cPassed + " passed, "
  + tSuite[ 1 ].cFailed + " failed, " + tSuite[ 1 ].cSkipped + " skipped"
)));

module.exports = {
  sMarkStale,
  fsMarkStale,
  fsPlaceRegion,
  fvsLineAttribution,
  fvsLineHeader,
  fsHeading
};
