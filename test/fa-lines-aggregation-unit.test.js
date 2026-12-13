"use strict";

const { faLines, fsHashForText } = require( "../scripts/spec-map-index.js" );

// @proves s-z28ucn
// @proves s-8g5yno
// @proves s-mn5and
// @proves s-n1ztut
// @proves s-2vgnq6
// @proves s-4hsltb
// @proves s-tghouh
/* {#ut-ipc32c} */ test( "aggregates unresolved requirements, implementation status, links, and guidance", () => {
  const sUnimplemented = "A required behavior has no implementation.";
  const sPending = "A pending behavior is already implemented.";
  const sGuidance = "Guidance followed by this source file.";
  const aUnimplemented = {
    sId: "s-open01", sType: "s", sHash: fsHashForText( sUnimplemented ),
    sText: sUnimplemented, sPath: "specs/example.md", nLine: 1,
    bMalformed: false, bNotImplemented: false, sTargets: null,
    vsReasonAttr: []
  };
  const aPending = {
    sId: "s-pend01", sType: "s", sHash: fsHashForText( sPending ),
    sText: sPending, sPath: "specs/example.md", nLine: 2,
    bMalformed: false, bNotImplemented: true, sTargets: null,
    vsReasonAttr: []
  };
  const aGuidance = {
    sId: "g-guide1", sType: "g", sHash: fsHashForText( sGuidance ),
    sText: sGuidance, sPath: "guidance/example.md", nLine: 1,
    bMalformed: false, bNotImplemented: false, sTargets: null,
    vsReasonAttr: []
  };
  const vaMarker = [ aUnimplemented, aPending, aGuidance ];
  const aModel = {
    vaMarker,
    vaCode: [{
      sPath: "src/example.js",
      sText: "// @implements " + aPending.sId + "@" + aPending.sHash + "\n"
        + "// @tested-by #ut-nope01\n"
        + "function pendingImplementation(){ return true; }\n"
    }],
    vaTestParsed: [],
    aRootRefs: { vaList: [], vaInclusion: [] },
    avaMarkerForId: new Map( vaMarker.map(( aMarker ) => (
      [ aMarker.sId, [ aMarker ] ]
    ))),
    avaMarkerForBody: new Map()
  };
  const aEnv = {
    vaGuided: [{
      sPath: "src/example.js",
      sText: "// @follows " + aGuidance.sId + "@" + aGuidance.sHash + "\n"
        + "const guided = true;\n"
    }],
    vaRecord: [],
    aFiles: { fsKind: () => "missing" }
  };

  const aLines = faLines( aModel, aEnv );

  expect( aLines.vaNoImplementation.map(( aMarker ) => aMarker.sId ))
    .toEqual([ "s-open01" ]);
  expect( aLines.vaStatusConflict.map(( aEntry ) => aEntry.aMarker.sId ))
    .toEqual([ "s-pend01" ]);
  expect( aLines.vaNoTestedBy.map(( aFile ) => aFile.sPath ))
    .toEqual([ "src/example.js" ]);
  expect( aLines.vaNoTestUnit.map(( aImpl ) => aImpl.sId ))
    .toEqual([ "s-pend01" ]);
  expect( aLines.vaCodeRefBad.map(( aRef ) => aRef.sReason ))
    .toContain( "no test unit has that id" );
  expect( aLines.vaFollows.map(( aFollows ) => [
    aFollows.sId, aFollows.sReason, aFollows.bStale
  ])).toEqual([[ "g-guide1", null, false ]]);
});
