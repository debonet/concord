"use strict";

const { fsProbes } = require( "../../../test/diagnostic-test-api.js" );

const aProbe = Object.freeze({
  sPath: "specs/probes.md", nLine: 4, sId: "s-probe1", sType: "s",
  bMalformed: false, bProbe: true
});
const aNotProbe = Object.freeze({
  sPath: "specs/probes.md", nLine: 5, sId: "s-plain1", sType: "s",
  bMalformed: false, bProbe: false
});
const aCallForProbe = Object.freeze({
  sPath: "test/probes.test.js", nLine: 8, sName: "matches probe",
  vaStmt: Object.freeze([ aProbe ])
});
const aCallForOther = Object.freeze({
  sPath: "test/probes.test.js", nLine: 9, sName: "does not match",
  vaStmt: Object.freeze([ aNotProbe ])
});
const aModel = Object.freeze({
  vaMarker: Object.freeze([ aProbe, aNotProbe ]),
  avaMarkerForId: new Map([
    [ aProbe.sId, [ aProbe ] ], [ aNotProbe.sId, [ aNotProbe ] ]
  ]),
  vaCallTest: Object.freeze([ aCallForProbe, aCallForOther ])
});

// @proves s-0ovkpr
// @proves s-mp16u6
// @proves s-nksahd
/* {#ut-6eu791} */ test( "prints probe statements with only tests that prove them", () => {
  expect( fsProbes( aModel )).toBe(
    "specs/probes.md:4  s-probe1\n"
      + "  test/probes.test.js:9  matches probe\n"
  );
  expect( Object.isFrozen( aModel )).toBe( true );
  expect( fsProbes({
    vaMarker: [ aNotProbe ],
    avaMarkerForId: new Map([[ aNotProbe.sId, [ aNotProbe ] ]]),
    vaCallTest: [ aCallForOther ]
  })).toBe( "" );
});
