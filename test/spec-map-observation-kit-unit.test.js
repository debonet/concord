"use strict";

const { faKitForModel } = require( "../scripts/spec-map-index.js" );

// @spec specs/observations.md
// @proves s-v4j8pk
// @proves s-a1ownx
/* {#ut-azc72b} */ test( "resolves only unique spec ids and treats only passed checks as satisfied", () => {
  const aUnique = { sId: "s-unique1", sType: "s" };
  const aDuplicateOne = { sId: "s-duplicate", sType: "s" };
  const aDuplicateTwo = { sId: "s-duplicate", sType: "s" };
  const aPassed = { sId: "i-passed1", sType: "i" };
  const aFailed = { sId: "i-failed1", sType: "i" };
  const aModel = {
    avaMarkerForId: new Map([
      [ aUnique.sId, [ aUnique ] ],
      [ aDuplicateOne.sId, [ aDuplicateOne, aDuplicateTwo ] ]
    ]),
    avaMarkerForBody: new Map(),
    aLines: { vaCheck: [
      { aMarker: aPassed, sStatus: "passed" },
      { aMarker: aFailed, sStatus: "failed" }
    ] }
  };
  const aKit = faKitForModel( aModel, () => false );

  expect( aKit.faMarkerForId( aUnique.sId )).toBe( aUnique );
  expect( aKit.faMarkerForId( aDuplicateOne.sId )).toBeNull();
  expect( aKit.faMarkerForId( "s-missing1" )).toBeNull();
  expect( aKit.fbSatisfied( aPassed )).toBe( true );
  expect( aKit.fbSatisfied( aFailed )).toBe( false );
});
