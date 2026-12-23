"use strict";

const { fsInferredLegacyTestKind } = require(
  "./legacy-test-kind-classification.js"
);

// @implements s-9aax1a
// @implements s-04499s
// @implements s-r7jx8p
// @implements s-3s9zlj
// @implements s-8yqeh5
// @implements s-w1c1et
// @implements s-ph4exx
// @implements s-9cq3pa
// @implements s-b1hxck
// @implements s-1u0xd1
// @implements s-vk5myd
// @implements s-m6o3w8
// @implements s-96pfa4
// @implements s-noboua
// @implements s-5nuz89
// @implements s-k3y8d5
// #im-5f0a61df
// @tested-by #ut-l0j5mo
// @tested-by #ut-275j52
// @tested-by #ut-8w83x5
// @tested-by #ut-245753
// @tested-by #ut-p6crb0
// @tested-by #ut-ni2ifj
// @tested-by #ut-2cekc1
const faAssignTestIdentity = ( reader, aModel, minter ) => {
  const maLegacyTarget = new Map();
  const vsOutput = [];
  const fsTestIdentityMarker = ( sId ) => `{#${sId}}`;
  aModel.vaTestParsed.forEach(( aTest ) => {
    let sText = aTest.sText;
    const vaEdit = [];
    const vaSideMarkerEdit = [];
    const vaSideMarkerAdd = [];
    const aLanguage = reader.faLanguageForPath(
      aTest.sPath, sText
    );
    aTest.vaCall.filter(( aCall ) => aCall.sKind === "test")
      .forEach(( aCall ) => {
        const vaIdentity = aCall.vaIdentity;
        const aMarker = vaIdentity.length === 1 ? vaIdentity[ 0 ] : null;
        let sId = aMarker?.sId || null;
        let sKind = aMarker?.sKind || null;
        if( aMarker?.bLegacy ){
          sKind ||= fsInferredLegacyTestKind( aModel, aCall, aTest.sPath );
          if( sKind !== null ){
            const sBody = aMarker.sId === "t-?" ? minter.fsId(
              sKind === "unit" ? "ut" : "it"
            ).slice( 3 ) : aMarker.sId.slice( 2 );
            sId = ( sKind === "unit" ? "ut-" : "it-" ) + sBody;
            if( aMarker.bSide ){
              vaSideMarkerEdit.push({ aMarker, sId });
            }
            else{
              vaEdit.push({ nStart: aMarker.nStart,
                nEnd: aMarker.nStart + aMarker.sText.length,
                sText: fsTestIdentityMarker( sId ), sId });
            }
            maLegacyTarget.set( "#" + aMarker.sId, "#" + sId );
          }
          else{
            vsOutput.push( aTest.sPath + ":" + aCall.nFirstLine
              + "  #" + aMarker.sId
              + "  requires human kind classification\n" );
          }
        }
        else if( aMarker !== null && !aMarker.bWell
          && /^(?:ut|it)-\?$/.test( aMarker.sId )
        ){
          const sPrefix = aMarker.sId.startsWith( "ut-?" ) ? "ut" : "it";
          sId = minter.fsId( sPrefix );
          if( aMarker.bSide ){
            vaSideMarkerEdit.push({ aMarker, sId });
          }
          else{
            vaEdit.push({ nStart: aMarker.nStart,
              nEnd: aMarker.nStart + aMarker.sText.length,
              sText: fsTestIdentityMarker( sId ), sId });
          }
        }
        else if( aMarker === null && vaIdentity.length === 0 ){
          const sKindInferred = fsInferredLegacyTestKind(
            aModel, aCall, aTest.sPath
          );
          if( sKindInferred !== null ){
            sId = minter.fsId( sKindInferred === "unit" ? "ut" : "it" );
            if( aTest.bSide ){
              vaSideMarkerAdd.push({ aCall, sId });
            }
            else{
              vaEdit.push({ aCall, sId });
            }
          }
        }
        if( sId !== null && /^(?:ut|it)-/.test( sId )
          && aCall.sLegacyUnitId
        ){
          maLegacyTarget.set(
            aTest.sPath + "#" + aCall.sLegacyUnitId, "#" + sId
          );
        }
        if( vaEdit.some(( aEdit ) => aEdit.sId === sId )
          || vaSideMarkerEdit.some(( aEdit ) => aEdit.sId === sId )
        ){
          vsOutput.push( aTest.sPath + ":" + aCall.nFirstLine
            + "  " + sId + "\n" );
        }
      });
    vaEdit.sort(( aA, aB ) => (
      ( aB.nStart ?? aB.aCall.nStart ) - ( aA.nStart ?? aA.aCall.nStart )
    )).forEach(( aEdit ) => {
      if( aEdit.aCall !== undefined ){
        if( typeof aLanguage?.fInsertTestIdentity !== "function" ){
          throw new Error(
            "no test identity marker insertion is defined for " + aTest.sPath
          );
        }
        sText = aLanguage.fInsertTestIdentity(
          sText, aEdit.aCall, aEdit.sId
        );
      }
      else{
        sText = sText.slice( 0, aEdit.nStart ) + aEdit.sText
          + sText.slice( aEdit.nEnd );
      }
    });
    if( aTest.bSide && vaSideMarkerEdit.length + vaSideMarkerAdd.length > 0 ){
      const vsLine = sText.split( "\n" );
      const vnLineMap = aTest.vnLineMap.slice();
      vaSideMarkerEdit.forEach(({ aMarker, sId }) => {
        const aDirective = aTest.vaOverlayDirective.find(( aEntry ) => (
          aEntry.nVirtualLine === aMarker.nLine
        ));
        if( aDirective === undefined ){
          throw new Error(
            "test identity sidecar marker lost its source line"
          );
        }
        vsLine[ aDirective.nVirtualLine - 1 ] = fsTestIdentityMarker( sId );
      });
      const anLine = vaSideMarkerAdd.map(({ aCall }) => aCall.nLine );
      if( new Set( anLine ).size !== anLine.length ){
        const vsLineSeen = new Set();
        const nDuplicate = anLine.find(( nLine ) => {
          if( vsLineSeen.has( nLine )){ return true; }
          vsLineSeen.add( nLine );
          return false;
        });
        throw new Error(
          "cannot assign sidecar identities to multiple test units on one line: "
          + aTest.sPathSidecar + ":" + nDuplicate
        );
      }
      vaSideMarkerAdd.sort(( aA, aB ) => aB.aCall.nLine - aA.aCall.nLine )
        .forEach(({ aCall, sId }) => {
          vsLine.splice( aCall.nLine, 0, fsTestIdentityMarker( sId ));
          vnLineMap.splice( aCall.nLine, 0, null );
        });
      reader.fWriteText( aTest.sPathSidecar, reader.fsDiffForOverlay(
        aTest.sTextTarget, aTest.sPath, vsLine.join( "\n" ), vnLineMap
      ));
    }
    else if( sText !== aTest.sText ){
      reader.fWriteText( aTest.sPath, sText );
    }
  });
  return { maLegacyTarget, vsOutput };
};

module.exports = { faAssignTestIdentity };
