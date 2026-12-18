"use strict";

const {
  aListSupersessionBad
} = require( "../../../test/diagnostic-test-api.js" );
const { fvaGateForList } = require( "../scripts/validation-policy.js" );

// @proves s-sxksqw
/* {#ut-l8nuxk} */ test( "invalid motive supersession entries refuse through diagnostic list 37", () => {
  const aBad = {
    sPath: "intent/blue.md", nLine: 11,
    sText: "m-blue superseded-by=m-missing",
    sReason: "replacement motive does not resolve"
  };
  expect( fvaGateForList(
    { vaSupersessionBad: [ aBad ] }, aListSupersessionBad, () => true
  )).toEqual([{
    nList: 37, aPlace: aBad,
    sLine: "(37) intent/blue.md:11  m-blue superseded-by=m-missing "
      + " (replacement motive does not resolve)"
  }]);
  expect( fvaGateForList(
    { vaSupersessionBad: [] }, aListSupersessionBad, () => true
  )).toEqual([]);
});
