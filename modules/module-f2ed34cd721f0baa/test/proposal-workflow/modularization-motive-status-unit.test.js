"use strict";

const { faMotiveStatus } = require( "../../scripts/modularization-motive-status.js" );

const faMotive = ( sId, sPath = "intent/current.md", aExtra = {} ) => ({
  sId, sType: "m", bMalformed: false, sPath, sText: sId, ...aExtra
});

// @proves s-d149sj
/* {#ut-tpq3wn} */ test( "motive status validates current intent references and follows supersession", () => {
  const aCurrent = faMotive( "m-abc123" );
  expect( faMotiveStatus({ vaMarker: [ aCurrent ] }, "m-abc123", [ "intent" ]) )
    .toMatchObject({ sProblem: null, aMotive: aCurrent, bCurrent: true,
      vaSuperseding: [] });

  expect( faMotiveStatus({ vaMarker: [] }, "m-abc123", [ "intent" ]) )
    .toMatchObject({ sProblem: "intent motive id does not resolve" });
  expect( faMotiveStatus({ vaMarker: [ aCurrent, aCurrent ] }, "m-abc123", [ "intent" ]) )
    .toMatchObject({ sProblem: "intent motive id is ambiguous" });
  expect( faMotiveStatus({ vaMarker: [ faMotive( "m-abc123", "spec/a.md" ) ] },
    "m-abc123", [ "intent" ]) ).toMatchObject({
    sProblem: "motive is not in a configured intent directory"
  });
  expect( faMotiveStatus({ vaMarker: [ faMotive( "m-abc123", "intent/a.md", {
    bMalformed: true
  }) ] }, "m-abc123", [ "intent" ]) ).toMatchObject({
    sProblem: "intent motive id does not resolve"
  });
  expect( faMotiveStatus({ vaMarker: [ { ...aCurrent, sType: "s" } ] },
    "m-abc123", [ "intent" ]) ).toMatchObject({
    sProblem: "intent motive id does not resolve"
  });
  expect( faMotiveStatus({ vaMarker: [ aCurrent ] }, "m-invalid", [ "intent" ]) )
    .toMatchObject({ sProblem: "intent reference is not a motive id" });

  const aMiddle = faMotive( "m-def456" );
  const aLatest = faMotive( "m-ghi789" );
  expect( faMotiveStatus({
    vaMarker: [ aCurrent, aMiddle, aLatest ],
    vaSupersession: [
      { sOld: "m-abc123", sNew: "m-def456" },
      { sOld: "m-def456", sNew: "m-ghi789" }
    ]
  }, "m-abc123", [ "intent" ]) ).toMatchObject({
    sProblem: null, bCurrent: false,
    vaSuperseding: [
      { id: "m-def456", text: "m-def456" },
      { id: "m-ghi789", text: "m-ghi789" }
    ]
  });
});
