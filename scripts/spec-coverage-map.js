"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsSha1 } = require( "./spec-coverage-collect.js" );
const aReview = require( "./spec-coverage-review.js" );
const aReport = require( "./spec-coverage-map-report.js" );
const { LinkReader } = require( "./spec-coverage-map-link-reader.js" );
const {
  faCallForUnit, favaCallRanForPath, fvaCallForFile, faUnitResolved
} = require( "./spec-coverage-map-unit-resolution.js" );
const { ffaAttributionCached } = require( "./spec-coverage-map-attribution.js" );
const {
  ReviewReader,
  faEntryForLine,
  faEntryResolved,
  fsVerdictFor,
  faReview,
  fbDischarging
} = aReview;
const { sMarkStale, fsReport, fsMarkStale } = aReport;
const { faMapFile, fsFile, fsSid } = require( "./spec-coverage-map-query.js" );

// @implements s-5d2c66
// @tested-by #ut-u5857s
// @tested-by #it-ucyuaj
// #im-57b0a3b4
const fbStaleFile = ( sDirRoot, sPath, aFile ) => {
  const sPathAbs = path.join( sDirRoot, sPath );
  return (
    !fs.existsSync( sPathAbs )
    || fsSha1( fs.readFileSync( sPathAbs, "utf8" )) !== aFile.sHash
  );
};

// @implements s-r6304g
// @tested-by #ut-2stqlw
// #im-66688236
const fvaUnitResolved = ( vaUnitMeasured, aTestIndex ) => {
  const vaCallForUnit = vaUnitMeasured.map(( aUnit ) => faCallForUnit(
    aUnit, aTestIndex.get( aUnit.sPathTest )
  ));
  const avaCallRan = favaCallRanForPath( vaUnitMeasured, vaCallForUnit );
  return vaUnitMeasured.map(( aUnit, n ) => faUnitResolved(
    aUnit,
    vaCallForUnit[ n ],
    fvaCallForFile( aUnit.sPathTest, avaCallRan, aTestIndex )
  ));
};

// @implements s-5d2c66
// @implements s-r6304g
// @implements s-c0jwlj
// @implements s-jgxw8n
// #im-0515811c
// @tested-by #it-ucyuaj
// @tested-by #ut-xljzd5
// @tested-by #ut-z4kp9d
// @tested-by #ut-s1hym2
const faMapJoined = ({ sDirRoot, aMeasurement, aLinks }) => {
  const abTestStale = new Map( Array.from( new Set(
    aMeasurement.vaUnit.map(( aUnit ) => aUnit.sPathTest )
  )).map(( sPath ) => {
    const aTestFile = aMeasurement.aTestFile?.[ sPath ];
    return [ sPath, aTestFile === undefined || fbStaleFile(
      sDirRoot, sPath, aTestFile
    ) ];
  }));
  const vaUnit = fvaUnitResolved( aMeasurement.vaUnit, aLinks.aTestIndex )
    .map(( aUnit ) => {
      const bStale = abTestStale.get( aUnit.sPathTest ) === true;
      return {
        ...aUnit,
        bStale,
        sLabel: bStale ? aUnit.sLabel + sMarkStale : aUnit.sLabel
      };
    });
  const faAttribution = ffaAttributionCached( vaUnit );
  const absStale = new Map( Object.entries( aMeasurement.aFile ).map((
    tEntry
  ) => [ tEntry[ 0 ], fbStaleFile( sDirRoot, tEntry[ 0 ], tEntry[ 1 ]) ]));
  return {
    aMeasurement,
    aLinks,
    vaUnit,
    abTestStale,
    vaAttributionProblem: vaUnit.filter(( aUnit ) => (
      aUnit.sName !== null && (
        aUnit.aCall === null || aUnit.bAttributionIncomplete
      )
    )).map(( aUnit ) => ({
      sSuite: aUnit.sSuite,
      sPathTest: aUnit.sPathTest,
      sName: aUnit.sName,
      sReason: aUnit.aCall === null
        ? "unmapped-callsite"
        : "global-delta-without-callsite"
    })),
    absStale,
    vaRegion: aMeasurement.vaRegion.map(( aRegion ) => {
      const aAttribution = faAttribution( aRegion.vnUnit );
      return {
        ...aRegion,
        bStale: absStale.get( aRegion.sPath ) === true
          || aRegion.vnUnit.some(( nUnit ) => vaUnit[ nUnit ]?.bStale ),
        aAttribution,
        ...aAttribution
      };
    })
  };
};

module.exports = {
  LinkReader,
  ReviewReader,
  faEntryForLine,
  faEntryResolved,
  fsVerdictFor,
  faMapJoined,
  faReview,
  fsReport,
  faMapFile,
  fsMarkStale,
  fsFile,
  fsSid,
  fbDischarging,
  fbStaleFile,
  faCallForUnit,
  fvaUnitResolved,
  ffaAttributionCached
};
