"use strict";

const path = require( "node:path" );
const { fvaLineOfType } = require( "./specification-statements.js" );
const { fasMarkerRoot } = require( "../../artifact-model/scripts/specification-roots.js" );
const { fasMarkerSatisfiedOwn } = require( "./statement-root-analysis.js" );
const { fvaTestIdentityBad } = require( "./test-identity-analysis.js" );
const { fvaTargetForModel } = require( "./artifact-target-resolution.js" );
const { TargetHasher } = require( "./artifact-target-hashing.js" );
const { fvaDefinitionForModel } = require( "./specification-definitions.js" );
const { faCheckForMarker } = require( "./human-check-analysis.js" );
const { faGuidanceReferenceAnalysis } = require(
  "./guidance-reference-analysis.js"
);
const { fvaNoUnitCoverage } = require( "./unit-coverage-analysis.js" );

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

// @implements s-n4cy8b
// @implements s-df84cf
// @tested-by #ut-ipc32c
// @tested-by #ut-2hdrr2
// @tested-by #ut-clr401
// @tested-by #it-z62p02
// #im-0b4d5225
const faLines = ( aModel, aEnv, aProviders = {}) => {
  const fProvider = ( sName, sKey, fDefault ) => (
    aProviders[ sName ]?.[ sKey ] || fDefault
  );
  const fTargetHasher = fProvider(
    "artifact-target-hashing", "TargetHasher", TargetHasher
  );
  const fTargetForModel = fProvider(
    "artifact-target-resolution", "fvaTargetForModel", fvaTargetForModel
  );
  const fCheckForMarker = fProvider(
    "human-check-analysis", "faCheckForMarker", faCheckForMarker
  );
  const fCodeReferenceResolved = fProvider(
    "implementation-reference-resolution", "fvaCodeReferenceResolved",
    ( aSource ) => aSource.vaCodeRef || []
  );
  const fNoUnitCoverage = fProvider(
    "unit-coverage-analysis", "fvaNoUnitCoverage", fvaNoUnitCoverage
  );
  const aGuidanceProviders = aProviders[ "guidance-reference-analysis" ] || {};
  const aGuidance = typeof aGuidanceProviders.fvaFollowsForFile === "function"
    ? aGuidanceProviders
    : faGuidanceReferenceAnalysis( aGuidanceProviders );
  const fFollowsForFile = aGuidance.fvaFollowsForFile || (() => []);
  const fFollowsResolved = aGuidance.faFollowsResolved || aProviders[
    "guidance-reference-analysis"
  ]?.faFollowsResolved;
  const hasher = new fTargetHasher( aModel, aEnv );
  const vaTestIdentityBad = fvaTestIdentityBad( aModel );
  aModel.vaCodeRef = fCodeReferenceResolved( aModel );
  const aLines = {
    hasher,
    vaTestIdentityBad,
    vaDefinition: fProvider(
      "specification-definitions", "fvaDefinitionForModel",
      fvaDefinitionForModel
    )( aModel ),
    vaTarget: fTargetForModel( aModel, aEnv ),
    vaCheck: fvaLineOfType( aModel, "i" ).map(( aMarker ) => (
      fCheckForMarker( aMarker, aEnv.vaRecord, hasher )
    )),
    vaFollows: aEnv.vaGuided.flatMap(( aFile ) => (
      aModel.aParseCache === undefined
        ? fFollowsForFile( aFile )
        : aModel.aParseCache.fxParse(
          "follows", aFile, ( aInput ) => fFollowsForFile({
            ...aInput,
            bSide: aFile.bSide,
            sPathSidecar: aFile.sPathSidecar,
            vaOverlayDirective: aFile.vaOverlayDirective,
            vnLineMap: aFile.vnLineMap
          })
        )
    )).map(( aFollows ) => fFollowsResolved( aModel, aFollows )),
    vaCodeRef: []
  };
  aLines.vaCodeRef = aModel.vaCodeRef;
  aLines.vaImplements = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "implements" && aRef.sReason === null
  ));
  aLines.vaTestedBy = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "tested-by" && aRef.sReason === null
  ));
  aLines.vaChecks = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "checks" && aRef.sReason === null
  ));
  aLines.vaCodeRefBad = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sReason !== null
  ));
  const avaImplementsForId = new Map();
  aLines.vaImplements.forEach(( aRef ) => {
    const vaRef = avaImplementsForId.get( aRef.sId ) || [];
    vaRef.push( aRef );
    avaImplementsForId.set( aRef.sId, vaRef );
  });
  const asImplementedId = new Set( avaImplementsForId.keys());
  const asTestedByPath = new Set(
    aLines.vaTestedBy.map(( aRef ) => aRef.sPathCode || aRef.sPath )
  );
  const asCheckedId = new Set( aLines.vaChecks.map(( aRef ) => aRef.sId ));
  const asMarkerRoot = fasMarkerRoot( aModel.aRootRefs );
  aLines.vaNoImplementation = fvaLineOfType( aModel, "s" ).filter(( aStmt ) => (
    !asMarkerRoot.has( aStmt )
    && !asImplementedId.has( aStmt.sId )
  ));
  aLines.vaStatusConflict = fvaLineOfType( aModel, "s" )
    .filter(( aStmt ) => aStmt.bNotImplemented)
    .map(( aStmt ) => ({
      aMarker: aStmt,
      vaRef: avaImplementsForId.get( aStmt.sId ) || []
    }))
    .filter(( aEntry ) => aEntry.vaRef.length > 0);
  aLines.vaNoTestedBy = aModel.vaCode.filter(( aFile ) => (
    !asTestedByPath.has( fsPosix( aFile.sPath ))
  ));
  aLines.vaLegacyTestedBy = aLines.vaTestedBy.filter(( aRef ) => (
    aRef.bLegacyTestFile
  ));
  aLines.vaNoTestUnit = fNoUnitCoverage( aModel, aLines );
  aLines.vaNoChecks = fvaLineOfType( aModel, "i" ).filter(( aCheck ) => (
    !asCheckedId.has( aCheck.sId )
  ));
  return { ...aLines, asMarkerSatisfiedOwn: fasMarkerSatisfiedOwn(
    aModel, aLines
  ) };
};

module.exports = { faLines };
