"use strict";

const { fvaIdentityForCall } = require( "./test-identity-for-call.js" );

// @implements s-v8artq
// @implements s-4k7p2c
// @implements s-6rxsc2
// @implements s-93643t
// @implements s-8efsh0
// @implements s-bnd069
// @tested-by #ut-z9x4qp
// @tested-by #ut-eke3bu
// #im-872a5624
const fvaTestIdentityBad = ( aModel ) => {
  const vaBad = [];
  const vaAllMarker = [];
  aModel.vaTestParsed.forEach(( aTest ) => {
    const vaCall = aTest.vaCall.map(( aCall ) => {
      if( aCall.sKind !== "test" ){ return aCall;}
      const vaIdentity = fvaIdentityForCall( aTest, aCall );
      const aIdentity = vaIdentity.length === 1 ? vaIdentity[ 0 ] : null;
      const bValid = aIdentity !== null && aIdentity.bWell;
      return {
        ...aCall,
        vaIdentity,
        sTestKind: bValid ? aIdentity.sKind || "unclassified" : null,
        sUnitId: bValid ? aIdentity.sId : null
      };
    });
    aTest.vaCall = vaCall;

    if( aTest.sSideProblem !== null ){
      vaBad.push({ sPath: aTest.sPathSidecar || aTest.sPath, nLine: 1,
        sProblem: "invalid test identity sidecar: " + aTest.sSideProblem });
    }
    const vaTestCall = vaCall.filter(( aCall ) => aCall.sKind === "test" );
    aTest.vaTestIdentity.forEach(( aMarker ) => {
      const aCall = vaTestCall.find(( aEntry ) => (
        aEntry.vaIdentity.includes( aMarker )
      ));
      vaAllMarker.push({ ...aMarker, sPath: aTest.sPath });
      if( !aMarker.bWell ){
        vaBad.push({ sPath: aTest.sPath, nLine: aMarker.nLine,
          sProblem: "malformed test identity marker " + aMarker.sText });
      }
      if( aCall === undefined ){
        vaBad.push({ sPath: aTest.sPath, nLine: aMarker.nLine,
          sProblem: "test identity marker is not on a test declaration line" });
      }
    });
    vaTestCall.forEach(( aCall ) => {
      if( aCall.vaIdentity.length !== 1 || aCall.sUnitId === null ){
        vaBad.push({
          sPath: aTest.sPath, nLine: aCall.nFirstLine,
          sProblem: aCall.vaIdentity.length === 0
            ? "test unit has no identity marker"
            : "test unit must have exactly one valid identity marker"
        });
      }
      else if( aCall.sTestKind === "unclassified" ){
        vaBad.push({
          sPath: aTest.sPath, nLine: aCall.nFirstLine,
          sProblem: `legacy test identity #${aCall.sUnitId} requires human kind classification`
        });
      }
    });
  });

  const maId = new Map();
  vaAllMarker.filter(( aMarker ) => aMarker.bWell).forEach(( aMarker ) => {
    const sBody = aMarker.sId.replace( /^(?:ut|it|t)-/, "" );
    const vaSeen = maId.get( sBody ) || [];
    vaSeen.push( aMarker );
    maId.set( sBody, vaSeen );
  });
  maId.forEach(( vaSeen, sId ) => {
    if( vaSeen.length < 2 ){ return;}
    vaSeen.forEach(( aMarker ) => vaBad.push({
      sPath: aMarker.sPath,
      nLine: aMarker.nLine,
      sProblem: "duplicate test identity body " + sId
    }));
  });
  return vaBad.sort(( aA, aB ) => (
    aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
  ));
};

module.exports = { fvaTestIdentityBad };
