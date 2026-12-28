"use strict";

// @implements s-ai27le
// @implements s-pg0vpb
// @implements s-pycv05
// @tested-by #ut-oym2kl
// @tested-by #ut-pyid01
// #im-f639e8b8
const fvaIdentityForCall = ( aTest, aCall ) => {
  if( aCall.sKind !== "test" ){ return [];}
  const nLine = aCall.nIdentityLine ?? aCall.nLine + 1;
  const vaOnLine = aTest.vaTestIdentity.filter(( aMarker ) => (
    aMarker.nLine === nLine
      || aMarker.nLine === aCall.nInlineIdentityLine
      || ( aMarker.bSide && aMarker.nLine === nLine - 1 )
  ));
  return vaOnLine.filter(( aMarker ) => {
    if( aMarker.bSide ){ return true;}
    if( aMarker.nLine === aCall.nInlineIdentityLine ){ return true;}
    if( aMarker.nStart <= aCall.nStart ){
      return !aTest.vaCall.some(( aOther ) => aOther.sKind === "test"
        && aOther !== aCall && aOther.nLine === aCall.nLine
        && aOther.nStart > aMarker.nStart && aOther.nStart < aCall.nStart );
    }
    return aMarker.nStart < aCall.nEnd
      && !aTest.vaCall.some(( aOther ) => aOther.sKind === "test"
        && aOther !== aCall && aOther.nLine === aCall.nLine
        && aOther.nStart > aCall.nStart && aOther.nStart < aMarker.nStart );
  });
};

module.exports = { fvaIdentityForCall };
