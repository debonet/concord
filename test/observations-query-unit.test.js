"use strict";

const { faSidObservation, fsLineForTargetQuery, fbStale } = require(
  "../scripts/spec-map-observations.js"
);

const faEntry = ( sId ) => ({
  sId,
  sPath: "observations.md",
  nLine: 4,
  sTitle: "A focused observation",
  sHeading: "A heading fallback",
  sReason: null,
  vaTarget: [
    {
      sId: "i-abc123",
      sType: "i",
      sTarget: "i-abc123@abcdef1",
      bForm: true,
      sStamp: "0000000",
      aMarker: { sHash: "abcdef1" }
    },
    {
      sId: null,
      sTarget: "malformed-target",
      bForm: false,
      sStamp: null,
      aMarker: null
    }
  ]
});

// @proves s-m3x7q2
/* {#ut-kjfehd} */ test( "a target is stale only when its recorded stamp differs", () => {
  const aMarker = { sHash: "abcdef1" };
  expect( fbStale({ sType: "i", sStamp: "7654321", aMarker })).toBe( true );
  expect( fbStale({ sType: "i", sStamp: "abcdef1", aMarker })).toBe( false );
  expect( fbStale({ sType: "i", sStamp: null, aMarker })).toBe( false );
  expect( fbStale({ sType: "s", sStamp: null, aMarker })).toBe( false );
});

const faObservations = ( vaEntry ) => ({
  vaEntry,
  vaObs: [{ nLine: 4, sStatus: "pending" }],
  vaCitation: [
    { sId: "o-abc123", sPath: "AGENTS.md", nLine: 9 },
    { sId: "o-other", sPath: "other.md", nLine: 2 }
  ]
});

// @proves s-hj6k2p
// @proves s-m3x7q2
// @proves s-l4dvnu
/* {#ut-z4alvl} */ test( "faSidObservation renders a unique entry and rejects absent or duplicate ids", () => {
  const aKit = { fbSatisfied: () => true };
  const aResult = faSidObservation(
    faObservations([ faEntry( "o-abc123" ) ]), "o-abc123", aKit
  );
  expect( aResult ).toEqual({
    sOut: [
      "observations.md:4  o-abc123  A focused observation",
      "status: pending",
      "target i-abc123  resolves  stamped  stale  satisfied",
      "target malformed-target  does not resolve  unstamped  not stale  not satisfied",
      "cited AGENTS.md:9",
      ""
    ].join( "\n" ),
    sErr: null
  });

  const aFallback = faSidObservation(
    faObservations([{ ...faEntry( "o-abc123" ), sTitle: "" }]),
    "o-abc123", aKit
  );
  expect( aFallback.sOut ).toContain(
    "observations.md:4  o-abc123  A heading fallback\n"
  );

  expect( faSidObservation( faObservations([]), "o-missing", aKit ))
    .toEqual({
      sOut: null,
      sErr: "query: no observation entry holds o-missing\n"
    });
  expect( faSidObservation(
    faObservations([ faEntry( "o-duplicate" ), faEntry( "o-duplicate" ) ]),
    "o-duplicate", aKit
  )).toEqual({
    sOut: null,
    sErr: "query: o-duplicate is held by 2 observation entries\n"
  });
});

// @proves s-hj6k2p
/* {#ut-viwzrw} */ test( "target query lines report hash-free statements and stamped checks", () => {
  const aSatisfied = { fbSatisfied: () => true };
  const aNotSatisfied = { fbSatisfied: () => false };
  expect( fsLineForTargetQuery({
    sId: "i-current",
    sType: "i",
    sTarget: "i-current@abcdef1",
    bForm: true,
    sStamp: "0000000",
    aMarker: { sHash: "abcdef1" }
  }, aSatisfied )).toBe(
    "target i-current  resolves  stamped  stale  satisfied"
  );
  expect( fsLineForTargetQuery({
    sId: "i-current",
    sType: "i",
    sTarget: "i-current@abcdef1",
    bForm: true,
    sStamp: "abcdef1",
    aMarker: { sHash: "abcdef1" }
  }, aNotSatisfied )).toBe(
    "target i-current  resolves  stamped  not stale  not satisfied"
  );
  expect( fsLineForTargetQuery({
    sId: "s-current", sTarget: "s-current", sType: "s", bForm: true,
    sStamp: null, aMarker: { sHash: "abcdef1" }
  }, aSatisfied )).toBe(
    "target s-current  resolves  hash-free  not stale  satisfied"
  );
  expect( fsLineForTargetQuery({
    sId: null,
    sTarget: "malformed-target",
    bForm: false,
    sStamp: null,
    aMarker: null
  }, { fbSatisfied: () => { throw new Error( "unresolved target queried" ); } }))
    .toBe( "target malformed-target  does not resolve  unstamped  not stale  not satisfied" );
});
