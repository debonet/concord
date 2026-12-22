"use strict";

const {
  fvaTargetForModel, faLineForId, fsReasonForFound
} = require( "../scripts/artifact-target-resolution.js" );

// @spec modules/module-df1928771e9f36ba/specs/artifact-target-resolution.md
// @proves s-pirwy6
/* {#ut-m1gdim} */ test( "normalizes project-relative target paths", () => {
  const { fsPathClean } = require(
    "../scripts/artifact-target-resolution.js"
  );

  expect( fsPathClean( "specs/../specs/build.md" )).toBe( "specs/build.md" );
  expect( fsPathClean( "specs\\..\\specs\\build.md/" ))
    .toBe( "specs/build.md" );
  expect( fsPathClean( "./src//build.js///" )).toBe( "src/build.js" );
});

// @spec modules/module-df1928771e9f36ba/specs/artifact-target-resolution.md
// @proves s-a2a778
/* {#ut-g5u3dd} */ test( "reports missing, duplicate, retyped, and uniquely resolved ids", () => {
  expect( fsReasonForFound({
    aLine: { sId: "s-aaaaaa" }, cPlace: 1, sIdRetyped: null
  }, "missing", "duplicate" )).toBeNull();
  expect( fsReasonForFound({
    aLine: null, cPlace: 2, sIdRetyped: null
  }, "missing", "duplicate" )).toBe( "duplicate" );
  expect( fsReasonForFound({
    aLine: null, cPlace: 0, sIdRetyped: "m-aaaaaa"
  }, "missing", "duplicate" )).toBe(
    "retyped: now m-aaaaaa, a line of type motive (m)"
  );
  expect( fsReasonForFound({
    aLine: null, cPlace: 0, sIdRetyped: null
  }, "missing", "duplicate" )).toBe( "missing" );
});

// @spec modules/module-df1928771e9f36ba/specs/artifact-target-resolution.md
// @proves s-udgvnc
// @proves s-dhs2hx
/* {#ut-w0x3pe} */ test( "looks up a marker by its stable id and reports duplicate or retyped ids", () => {
  const aLine = { sId: "s-aaaaaa", sType: "s" };
  expect( faLineForId({
    avaMarkerForId: new Map([[ "s-aaaaaa", [ aLine ] ]]),
    avaMarkerForBody: new Map([[ "aaaaaa", [ aLine ] ]])
  }, "s-aaaaaa" )).toEqual({
    aLine, cPlace: 1, sIdRetyped: null, aNamed: aLine
  });

  expect( faLineForId({
    avaMarkerForId: new Map([[ "s-aaaaaa", [ aLine, aLine ] ]]),
    avaMarkerForBody: new Map([[ "aaaaaa", [ aLine ] ]])
  }, "s-aaaaaa" )).toEqual({
    aLine: null, cPlace: 2, sIdRetyped: null, aNamed: aLine
  });

  const aRetyped = { sId: "m-aaaaaa", sType: "m" };
  expect( faLineForId({
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map([[ "aaaaaa", [ aRetyped ] ]])
  }, "s-aaaaaa" )).toEqual({
    aLine: null, cPlace: 0, sIdRetyped: "m-aaaaaa", aNamed: aRetyped
  });
});

// @spec modules/module-df1928771e9f36ba/specs/artifact-target-resolution.md
// @proves s-3ok5yk
/* {#ut-v6x3qf} */ test( "resolves pointer targets against indexed markers and the project", () => {
  const aPointer = {
    sId: "p-abc123", sPath: "specs/source.md", nLine: 2,
    sType: "p", sTargets: "s-aaaaaa", bMalformed: false
  };
  const aStatement = {
    sId: "s-aaaaaa", sBody: "aaaaaa", sPath: "specs/target.md",
    nLine: 4, sType: "s", sHash: "7654321", bMalformed: false
  };
  const aModel = {
    vaMarker: [ aPointer, aStatement ],
    avaMarkerForId: new Map([
      [ "p-abc123", [ aPointer ] ], [ "s-aaaaaa", [ aStatement ] ]
    ]),
    avaMarkerForBody: new Map([
      [ "abc123", [ aPointer ] ], [ "aaaaaa", [ aStatement ] ]
    ]),
    vaSpecParsed: []
  };
  const aEnv = {
    aFiles: {
      fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
      fvaSpecCollection: () => ({ vsPath: [], sReason: null })
    },
    fbExists: () => true
  };

  expect( fvaTargetForModel( aModel, aEnv )).toMatchObject([
    {
      aMarker: aPointer,
      sPath: "specs/source.md",
      nLine: 2,
      sRelationship: "points-to",
      sTarget: "s-aaaaaa",
      bForm: true,
      sIdRetyped: null,
      sReason: null
    }
  ]);
});

