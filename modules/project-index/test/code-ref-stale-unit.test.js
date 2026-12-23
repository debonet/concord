// @spec specs/artifact-markers.md
"use strict";

const { faResolvedForCodeRef } = require(
  "../scripts/implementation-reference-resolution.js"
);

// @spec modules/concord-core/specs/implementation-reference-resolution.md
// @proves s-k3sml3
// @proves s-4f3e10
// @proves s-9bf0e6
// @proves s-duj9ya
// @proves s-bqb2j0
// @proves s-0lutrv
// @proves s-sd2ek1
// @proves s-1evwsl
// @proves s-bnd038
// @proves s-bnd042
/* {#ut-9p7fwi} */ test( "classifies invalid refs and legacy hashes on both sides of the cutoff", () => {
  const aLine = {
    sId: "s-abc123", sType: "s", sHash: "7654321"
  };
  const aModel = {
    avaMarkerForId: new Map([[ "s-abc123", [ aLine ] ]]),
    avaMarkerForBody: new Map([[ "abc123", [ aLine ] ]])
  };
  const aBaseRef = {
    sKind: "implements", sTarget: "s-abc123", sStamp: "1234567",
    bWell: true, bEmptySourceRegion: false, bMisplaced: false
  };

  const aSidecar = faResolvedForCodeRef( aModel, {
    ...aBaseRef,
    bSide: true,
    sPath: "src/artifact.bin",
    sPathSidecar: "src/artifact.bin.concord",
    nLine: 4
  });
  const aInline = faResolvedForCodeRef( aModel, {
    ...aBaseRef,
    bSide: false,
    sPath: "src/module.js",
    nLine: 8
  });

  expect( aSidecar ).toMatchObject({
    sReason: "stale hash", sId: null,
    sPath: "src/artifact.bin", sPathSidecar: "src/artifact.bin.concord",
    nLine: 4
  });
  expect( aInline ).toMatchObject({ sReason: "stale hash", sId: null });
  expect( faResolvedForCodeRef( aModel, {
    ...aBaseRef, sStamp: "7654321"
  })).toMatchObject({ sReason: null, sId: "s-abc123" });
  expect( faResolvedForCodeRef( aModel, {
    ...aBaseRef, sStamp: ""
  })).toMatchObject({ sReason: null, sId: "s-abc123" });

  const aDuplicateModel = {
    ...aModel,
    avaMarkerForId: new Map([[ "s-abc123", [ aLine, aLine ] ]])
  };
  expect( faResolvedForCodeRef( aDuplicateModel, {
    ...aBaseRef, sStamp: ""
  })).toMatchObject({
    sReason: "statement id does not resolve uniquely", sId: null
  });

  const aWrongTypeModel = {
    ...aModel,
    avaMarkerForId: new Map([[ "s-abc123", [{ ...aLine, sType: "m" }] ]])
  };
  expect( faResolvedForCodeRef( aWrongTypeModel, {
    ...aBaseRef, sStamp: ""
  })).toMatchObject({
    sReason: "names a line of type motive (m)", sId: null
  });

  const aEmptyModel = {
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map()
  };
  expect( faResolvedForCodeRef( aEmptyModel, {
    ...aBaseRef, sTarget: "s-missng"
  })).toMatchObject({
    sReason: "statement id does not resolve uniquely", sId: null
  });
  expect( faResolvedForCodeRef( aModel, {
    ...aBaseRef, sTarget: "not-a-reference", sStamp: "?"
  })).toMatchObject({ sReason: "malformed", sId: null });

  jest.useFakeTimers().setSystemTime( new Date( "2027-03-12T00:00:00Z" ));
  try{
    expect( faResolvedForCodeRef( aModel, aBaseRef )).toMatchObject({
      sReason: "malformed legacy syntax", sId: null
    });
    expect( faResolvedForCodeRef( aEmptyModel, {
      ...aBaseRef, sTarget: "s-missng", sStamp: ""
    })).toMatchObject({
      sReason: "statement id does not resolve uniquely", sId: null
    });
  }
  finally{
    jest.useRealTimers();
  }
});
