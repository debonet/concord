"use strict";

const { fvsLineForObservation } = require(
  "../scripts/spec-map-observations.js"
);

// @proves s-cz0mnp
/* {#ut-9yps1j} */ test( "an observation line shows entry details and pending targets", () => {
  const aKit = { fsWords: () => "Observation title words" };
  expect( fvsLineForObservation({
    sPath: "observations.md",
    nLine: 12,
    sId: "o-abc123",
    sTitle: "Observation title words and more detail",
    sStatus: "pending",
    cCited: 2,
    vaHold: [
      { sId: "s-def456", vsWhy: [ "unstamped", "stale" ]},
      { sId: "i-ghi789", vsWhy: [ "not passed" ]}
    ]
  }, aKit )).toEqual([
    "observations.md:12  o-abc123  Observation title words  pending  cited 2",
    "  s-def456  unstamped, stale",
    "  i-ghi789  not passed"
  ]);

  expect( fvsLineForObservation({
    sPath: "observations.md",
    nLine: 13,
    sId: null,
    sTitle: "Observation title words",
    sStatus: "retirable",
    cCited: 0,
    vaHold: []
  }, aKit )).toEqual([
    "observations.md:13  placeholder  Observation title words  retirable  cited 0"
  ]);
});
