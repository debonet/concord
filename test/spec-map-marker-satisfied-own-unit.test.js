"use strict";

const { fasMarkerSatisfiedOwn } = require( "../scripts/spec-map-index.js" );

// @proves s-3k6zj0
// @proves s-a1ownx
/* {#ut-2t9ukz} */ test( "counts only well-formed targets, valid definitions, and passed checks as satisfied", () => {
  const aPointer = {
    sType: "p", bMalformed: false, vsReasonAttr: []
  };
  const aBadPointer = {
    sType: "p", bMalformed: false, vsReasonAttr: []
  };
  const aGuidance = {
    sType: "g", bMalformed: false, vsReasonAttr: []
  };
  const aBadGuidance = {
    sType: "g", bMalformed: false, vsReasonAttr: [ "malformed" ]
  };
  const aMalformedPointer = {
    sType: "p", bMalformed: true, vsReasonAttr: []
  };
  const aStatement = {
    sType: "s", bMalformed: false, vsReasonAttr: []
  };
  const aDefinition = {
    sType: "d", bMalformed: false, vsReasonAttr: []
  };
  const aBadDefinition = {
    sType: "d", bMalformed: false, vsReasonAttr: []
  };
  const aPassedCheck = {
    sType: "i", bMalformed: false, vsReasonAttr: []
  };
  const aUnpassedCheck = {
    sType: "i", bMalformed: false, vsReasonAttr: []
  };
  const aModel = { vaMarker: [
    aPointer, aBadPointer, aGuidance, aBadGuidance, aMalformedPointer,
    aStatement, aDefinition, aBadDefinition, aPassedCheck, aUnpassedCheck
  ] };
  const aLines = {
    vaTarget: [
      { aMarker: aPointer, sReason: null },
      { aMarker: aBadPointer, sReason: "no such target" },
      { aMarker: aGuidance, sReason: null },
      { aMarker: aBadGuidance, sReason: null }
    ],
    vaDefinition: [
      { aMarker: aDefinition, bValid: true },
      { aMarker: aBadDefinition, bValid: false }
    ],
    vaCheck: [
      { aMarker: aPassedCheck, sStatus: "passed" },
      { aMarker: aUnpassedCheck, sStatus: "failed" }
    ]
  };

  expect( fasMarkerSatisfiedOwn( aModel, aLines )).toEqual(new Set([
    aPointer, aGuidance, aDefinition, aPassedCheck
  ]));
});
