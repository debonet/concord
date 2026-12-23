"use strict";

const { fvaRulingForModel } = require( "./motive-ruling-analysis.js" );
const {
  fvaProblemForChecks, fvaNoCodeForChecks
} = require( "../../project-index/scripts/human-check-analysis.js" );
const { fvaLineOfType } = require( "../../project-index/scripts/specification-statements.js" );

// @implements s-2d9c1a
// @tested-by #ut-qh8nox
// #im-c77e90a2
const faTypeLists = ( aModel, aRoots ) => {
  const aLines = aModel.aLines;
  return {
    vaSupersessionBad: aModel.vaSupersessionBad || [],
    vaObsoleteSpec: aModel.vaObsoleteSpec || [],
    vaDangling: aLines.vaTarget.filter(( aTarget ) => (
      ( aTarget.sRelationship === undefined
        || aTarget.sRelationship === "points-to" )
      && aTarget.bForm && aTarget.sReason !== null
    )),
    vaUnused: aLines.vaDefinition
      .filter(( aEntry ) => aEntry.bForm && aEntry.vaUse.length === 0 )
      .map(( aEntry ) => ({ ...aEntry, sPath: aEntry.aMarker.sPath })),
    vaUnderived: fvaLineOfType( aModel, "m" ).filter(( aMarker ) => (
      !aRoots.asMarkerRoot.has( aMarker )
    )),
    vaRuling: fvaRulingForModel( aModel ),
    vaFollowsBad: aLines.vaFollows
      .filter(( aFollows ) => aFollows.sReason !== null || aFollows.bStale )
      .sort(( aA, aB ) => (
        aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
      )),
    vaUncited: fvaLineOfType( aModel, "g" ).filter(( aMarker ) => (
      !aMarker.bViaPrompt && !aLines.vaFollows.some(( aFollows ) => (
        aMarker.sId !== null && aFollows.sId === aMarker.sId
      ))
    )),
    vaNoCode: fvaNoCodeForChecks( aLines.vaCheck, aLines.vaChecks ),
    vaNoImplementation: aLines.vaNoImplementation,
    vaStatusConflict: aLines.vaStatusConflict,
    vaNoTestedBy: aLines.vaNoTestedBy,
    vaNoTestUnit: aLines.vaNoTestUnit,
    vaLegacyTestedBy: aLines.vaLegacyTestedBy,
    vaLegacyTestUnit: aLines.vaTestedBy.filter(( aRef ) => aRef.bLegacyTestUnit ),
    vaTestIdentityBad: aLines.vaTestIdentityBad || [],
    vaImplementationIdentityBad: aLines.vaImplementationIdentityBad || [],
    vaCodeRefBad: aLines.vaCodeRefBad,
    vaSideBad: aModel.vaSideBad,
    vaImplements: aLines.vaImplements,
    vaProblem: fvaProblemForChecks( aLines.vaCheck )
  };
};

module.exports = { faTypeLists };
