"use strict";

const { faTestSourceRelations: faTestSourceRelationsDefault } = require(
  "./test-source-relations.js"
);
const { faTestOwned } = require( "./test-owner-analysis.js" );
const { faLinkResolved } = require( "./test-reference-resolution.js" );
const { faTestLinked } = require( "./test-linked-analysis.js" );
const { faCallGuarded, fasIdBacked } = require( "./test-guard-analysis.js" );
const { faUnlinkedForCalls, fbCallUnlinked } = require(
  "./unlinked-test-calls.js"
);

// @implements s-w6n3k9
// @tested-by #ut-atrspc
// #im-5b1da601
const faCreateTestProofResolution = ({
  faParseTest, fTestSourceRelations = faTestSourceRelationsDefault
}) => {
  const faTestLinkedBound = (
    aTest, aIndex, fTestSourceRelationsOverride = fTestSourceRelations
  ) => faTestLinked( aTest, aIndex, fTestSourceRelationsOverride );

  // @implements s-r6j3cp
  // @tested-by #ut-7w2m9k
  // #im-0d891d3a
  const fvaTestResolved = ( vaTest, aIndex, aParseCache ) => {
    const vaTestLinked = vaTest.map(( aFile ) => (
      faTestLinkedBound(
        aParseCache === undefined || aFile.bExplicitTest
          ? faParseTest( aFile )
          : aParseCache.fxParse( "test", aFile, faParseTest ),
        aIndex
      )
    ));
    const asIdBacked = fasIdBacked( vaTestLinked );
    return vaTestLinked.map(( aTest ) => {
      const vaGuard = aTest.vaGuard.map(( aGuard ) => ({
        ...aGuard,
        bBacked: aGuard.sReason === null
          && asIdBacked.has( aGuard.aStmt.sId )
      }));
      const aGuarded = {
        ...aTest,
        vaGuard,
        vaCall: aTest.vaCall.map(( aCall ) => (
          faCallGuarded( aCall, vaGuard )
        ))
      };
      return faTestOwned( aGuarded );
    });
  };
  return {
    faLinkResolved, faTestLinked: faTestLinkedBound, fvaTestResolved
  };
};

module.exports = {
  faCreateTestProofResolution,
  faUnlinkedForCalls,
  fbCallUnlinked
};
