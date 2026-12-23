"use strict";

const { faTestSourceRelations: faTestSourceRelationsDefault } = require(
  "./test-source-relations.js"
);
const { fvaIdentityForCall } = require( "./test-identity-for-call.js" );
const { faTestOwned } = require( "./test-owner-analysis.js" );
const { faLinkResolved } = require( "./test-reference-resolution.js" );
const { fsTestUnitId } = require( "./legacy-test-unit-identity.js" );
const { faCallProved, fvaStmtUnique } = require(
  "./test-call-proof-analysis.js"
);
const { faImplementsInTest } = require( "./test-implementation-resolution.js" );

// @implements s-i6cch2
// @implements s-bnd040
// @implements s-9wbr29
// @implements s-8zibli
// @implements s-v0q6n1
// @implements s-9d2h6w
// @implements s-k8t2pc
// @implements s-v7r4p2
// @implements s-j5c9x3
// @implements s-g2t7n4
// @tested-by #it-6q1r5b
// @tested-by #it-sb8y8n
// @tested-by #it-mznspq
// @tested-by #it-0g9wi5
// @tested-by #it-hnuja0
// @tested-by #ut-qgat03
// @tested-by #ut-sj09lq
// @tested-by #ut-6xp7q0
// @tested-by #ut-ay7uva
// @tested-by #ut-y61itz
// #im-5629f7f2
const faTestLinked = (
  aTest, aIndex, fTestSourceRelations = faTestSourceRelationsDefault
) => {
  const fvaResolved = ( vaLink ) => vaLink.map(( aLink ) => (
    faLinkResolved( aLink, aTest.sPath, aIndex )
  ));
  const vaLink = fvaResolved( aTest.vaLink );
  const aRelations = fTestSourceRelations({
    aTestUnits: aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" ),
    aProofGroups: vaLink,
    aTestImplementationGroups: aTest.vaImplements
  });
  const vaProofForCall = ( aCall ) => aRelations.vaTestProofRelation
    .filter(( aRelation ) => aRelation.aTestUnit === aCall )
    .map(( aRelation ) => aRelation.aGroup );
  const maOccurrence = new Map();
  const vaCall = aTest.vaCall.map(( aCall ) => {
    const nFirstLine = aCall.nLine + 1;
    const nLastLine = aTest.sText.slice(
      0, Math.max( aCall.nStart, aCall.nEnd - 1 )
    ).split( "\n" ).length;
    const sRange = `${nFirstLine}:${nLastLine}`;
    const nOccurrence = aCall.sKind === "test"
      ? ( maOccurrence.get( sRange ) || 0 ) + 1 : 0;
    if( aCall.sKind === "test" ){ maOccurrence.set( sRange, nOccurrence );}
    const vaIdentity = fvaIdentityForCall( aTest, aCall );
    return {
      ...faCallProved( aCall, aTest.vaCall, vaProofForCall( aCall )),
      nFirstLine, nLastLine,
      sLegacyUnitId: aCall.sKind === "test"
        ? fsTestUnitId( aTest.sPath, { nFirstLine, nLastLine }, nOccurrence )
        : null,
      vaIdentity,
      sTestKind: vaIdentity.length === 1 && vaIdentity[ 0 ].bWell
        ? vaIdentity[ 0 ].sKind || "unclassified" : null,
      sUnitId: aCall.sKind === "test" && vaIdentity.length === 1
        && vaIdentity[ 0 ].bWell ? vaIdentity[ 0 ].sId : null
    };
  });
  const aCallByRaw = new Map( aTest.vaCall.map(( aCall, nIndex ) => (
    [ aCall, vaCall[ nIndex ] ]
  )));
  return {
    ...aTest,
    vaLink,
    vaGuard: fvaResolved( aTest.vaGuard ),
    vaCall,
    vaImplements: aTest.vaImplements.map(( aImpl ) => (
      faImplementsInTest(
        aImpl, aTest.sPath, aIndex,
        aRelations.vaTestImplementationRelation
          .filter(( aRelation ) => aRelation.aGroup === aImpl )
          .map(( aRelation ) => aCallByRaw.get( aRelation.aTestUnit ))
      )
    ))
  };
};

module.exports = { faTestLinked };
