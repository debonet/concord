"use strict";

const { fvsWhyForTarget } = require(
  "../scripts/spec-map-observations.js"
);

const faTarget = ({
  sType = "i", sStamp = "7654321", sHash = "7654321"
} = {}) => ({
  sType,
  sStamp,
  aMarker: { sHash }
});

const faKit = ( bSatisfied ) => ({
  fbSatisfied: () => bSatisfied
});

// @proves s-comu8t
/* {#ut-gg46qw} */ test( "a rules-file hand check stays pending after the check passes", () => {
  expect( fvsWhyForTarget(
    faTarget({ sType: "i" }), true, faKit( true )
  )).toEqual([ "hand check cited from a rules file" ]);
});
