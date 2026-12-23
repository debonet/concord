"use strict";

const { faRoots, fasIdProved, fasMarkerRoot } = require(
  "../../project-index/scripts/specification-roots.js"
);
const {
  fvaIncompleteForSpec, fvaIncompleteForTypes, fvaPlaceholderForMarker
} = require( "./specification-analysis.js" );
const { fvaMarkerBad } = require( "../../artifact-model/scripts/artifact-marker-validation.js" );
const { fvaTestIdentityBad } = require( "../../project-index/scripts/test-identity-analysis.js" );
const { fvaUnitTestStructureBad } = require(
  "./unit-test-structure-analysis.js"
);
const { faTypeLists } = require( "./diagnostic-finding-lists.js" );
const { fvaLegacyTestUnitForScope } = require(
  "./legacy-test-unit-scope.js"
);
const { fvaUnprovedForModel } = require( "../../project-index/scripts/statement-root-analysis.js" );
const { fvaStmtForModel } = require( "./queryable-statements.js" );

const path = require( "node:path" );
const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

// @implements s-c3fd10
// @tested-by #ut-rt6h54
// #im-bba1d09c
const fvaUnbackedForSpec = ( vaUnbacked, sPathSpec ) => (
  vaUnbacked.filter(( aEntry ) => aEntry.aStmt.sPath === sPathSpec )
);

// @implements s-337iwc
// @implements s-d3148c
// @implements s-5k8w2d
// @tested-by #ut-r62qa1
// #im-c23bdc5b
const faStatements = ( aModel ) => {
  const asIdProved = fasIdProved( aModel );
  const aRoots = faRoots( aModel, asIdProved );
  const vaStmt = fvaStmtForModel( aModel );
  const aTypes = faTypeLists( aModel, aRoots );
  return {
    ...aTypes,
    fbSatisfied: aRoots.fbSatisfied,
    vaStmt,
    vaRootBad: aRoots.vaRootBad,
    vaRoot: aRoots.vaRoot,
    vaArch: aRoots.vaArch,
    vaRederive: aRoots.vaRederive,
    vaUnstamped: aRoots.vaUnstamped,
    vaMarkerBad: fvaMarkerBad( aModel ),
    vaUnproved: fvaUnprovedForModel(
      vaStmt, asIdProved, aRoots.asMarkerRoot
    ),
    vaLinkBad: aModel.vaLinkAny.filter(( aLink ) => aLink.sReason !== null ),
    vaStale: aModel.vaLinkAny.filter(( aLink ) => aLink.bStale ),
    vaUnbacked: fvaUnbackedGuard( aModel.vaGuard ),
    vaStaleSibling: [],
    vaIncomplete: aModel.vaSpecParsed
      .filter(( aSpec ) => aSpec.bComplete )
      .flatMap(( aSpec ) => (
        fvaIncompleteForSpec( aModel, aSpec )
          .concat( fvaIncompleteForTypes( aTypes, aSpec.sPath ))
          .map(( aEntry ) => ({ ...aEntry, sPathSpec: aSpec.sPath }))
      )),
    vaPlaceholder: fvaPlaceholderForMarker( aModel.vaMarker ),
    vaFenceUnclosed: aModel.vaSpecParsed.flatMap(( aSpec ) => (
      aSpec.vaFenceUnclosed
    )),
    vaUnitTestStructureBad: fvaUnitTestStructureBad( aModel )
  };
};

// @implements s-c3fd10
// @implements s-5k8w2d
// @implements s-9ab4xw
// @implements s-k3m72a
// @implements s-p6t1zy
// @implements s-8fq5cn
// @implements s-7x4m2q
// @implements s-3n9b5v
// @tested-by #ut-4pyp3n
// @tested-by #ut-h706by
// @tested-by #ut-5mgb3q
// #im-f60d418c
const faStatementsScoped = ( aStmtList, aScope, aModel ) => {
  if( aScope === null ){ return aStmtList;}
  const fbSpec = ( aEntry ) => aEntry.sPath === aScope.sPathSpec;
  const fbSpecMarker = ( aEntry ) => fbSpec( aEntry.aMarker );
  return {
    vaStmt: aStmtList.vaStmt.filter( fbSpec ),
    vaRootBad: aStmtList.vaRootBad.filter( fbSpec ),
    vaRoot: aStmtList.vaRoot.filter(( aRoot ) => (
      fbSpec( aRoot ) || aRoot.vaConclusion.some( fbSpecMarker )
    )),
    vaArch: aStmtList.vaArch.filter( fbSpec ),
    vaRederive: aStmtList.vaRederive.filter(( aEntry ) => (
      fbSpec( aEntry ) || fbSpec( aEntry.aRef.aTarget )
    )),
    vaUnstamped: aStmtList.vaUnstamped.filter( fbSpec ),
    vaMarkerBad: aStmtList.vaMarkerBad.filter(( aEntry ) => (
      fbSpec( aEntry ) || aScope.asIdStmt.has( aEntry.sId )
    )),
    vaSupersessionBad: aStmtList.vaSupersessionBad,
    vaObsoleteSpec: aStmtList.vaObsoleteSpec.filter( fbSpec ),
    vaUnproved: aStmtList.vaUnproved.filter( fbSpec ),
    vaLinkBad: aStmtList.vaLinkBad.filter(( aEntry ) => (
      aScope.asPathTest.has( aEntry.sPath )
    )),
    vaStale: aStmtList.vaStale.filter(( aEntry ) => fbSpec( aEntry.aStmt )),
    vaUnbacked: fvaUnbackedForSpec( aStmtList.vaUnbacked, aScope.sPathSpec ),
    vaStaleSibling: aStmtList.vaStale.filter(( aEntry ) => (
      !fbSpec( aEntry.aStmt ) && aScope.asPathTest.has( aEntry.sPath )
    )),
    vaIncomplete: aStmtList.vaIncomplete.filter(( aEntry ) => (
      aEntry.sPathSpec === aScope.sPathSpec
    )),
    vaPlaceholder: aStmtList.vaPlaceholder.filter( fbSpec ),
    vaFenceUnclosed: aStmtList.vaFenceUnclosed.filter( fbSpec ),
    vaDangling: aStmtList.vaDangling.filter( fbSpec ),
    vaUnused: aStmtList.vaUnused.filter( fbSpec ),
    vaUnderived: aStmtList.vaUnderived.filter( fbSpec ),
    vaRuling: aStmtList.vaRuling.filter( fbSpec ),
    vaFollowsBad: aStmtList.vaFollowsBad.filter(( aFollows ) => (
      aFollows.sPathNamed === aScope.sPathSpec
    )),
    vaUncited: aStmtList.vaUncited.filter( fbSpec ),
    vaNoCode: aStmtList.vaNoCode.filter( fbSpec ),
    vaNoImplementation: aStmtList.vaNoImplementation.filter( fbSpec ),
    vaStatusConflict: aStmtList.vaStatusConflict.filter( fbSpecMarker ),
    vaNoTestedBy: aStmtList.vaNoTestedBy.filter(( aFile ) => (
      aModel.aLines.vaImplements.some(( aRef ) => (
        ( aRef.sPathCode || aRef.sPath ) === fsPosix( aFile.sPath )
        && aScope.asIdStmt.has( aRef.sId )
      ))
    )),
    vaNoTestUnit: aStmtList.vaNoTestUnit.filter(( aImpl ) => (
      aScope.asIdStmt.has( aImpl.sId )
    )),
    vaFileWide: aModel.aLines.vaCodeRef.filter(( aRef ) => (
      aRef.sReason === null && aRef.bFileWide
        && aScope.asIdStmt.has( aRef.sId )
    )),
    vaLegacyTestedBy: aStmtList.vaLegacyTestedBy.filter(( aRef ) => (
      aModel.aLines.vaImplements.some(( aImpl ) => (
        aImpl.sId !== null && aScope.asIdStmt.has( aImpl.sId )
        && ( aImpl.sPathCode || aImpl.sPath ) === ( aRef.sPathCode || aRef.sPath )
        && aImpl.nSourceStartLine < aRef.nSourceEndLine
        && aImpl.nSourceEndLine > aRef.nSourceStartLine
      ))
    )),
    vaLegacyTestUnit: fvaLegacyTestUnitForScope(
      aStmtList.vaLegacyTestUnit, aScope.asPathTest
    ),
    vaTestIdentityBad: aStmtList.vaTestIdentityBad.filter(( aEntry ) => (
      aScope.asPathTest.has( aEntry.sPath )
    )),
    vaUnitTestStructureBad: aStmtList.vaUnitTestStructureBad.filter(( aEntry ) => (
      aScope.asPathTest.has( aEntry.sPath )
    )),
    vaImplementationIdentityBad: aStmtList.vaImplementationIdentityBad,
    vaSideBad: [],
    vaCodeRefBad: aStmtList.vaCodeRefBad.filter(( aRef ) => (
      aRef.sId === null || aScope.asIdStmt.has( aRef.sId )
    )),
    vaProblem: aStmtList.vaProblem.filter( fbSpec )
  };
};

// @implements s-337iwc
// @tested-by #ut-10sm21
// #im-3be2da6e
const fvaUnbackedGuard = ( vaGuard ) => vaGuard.filter(( aGuard ) => (
  aGuard.sReason === null && !aGuard.bBacked
));

module.exports = { faStatements, faStatementsScoped, fvaUnbackedForSpec, fvaUnbackedGuard };
