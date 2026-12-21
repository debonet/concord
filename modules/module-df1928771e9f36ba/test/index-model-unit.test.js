"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );

// @proves s-zbqk19
// @proves s-gpjrnd
// @proves s-5m8c2v
// @proves s-2d061f
// @proves s-68vt2k
// @proves s-yq6p2f
// @proves s-v7n4cz
/* {#ut-loph47} */ test( "relationship index resolves specifications, implementation regions, and unit-test evidence", () => {
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: "# A\n\n* {#s-abc123 <arch} A specification.\n"
    }],
    vaTest: [{
      sPath: "test/a.test.js",
      sText: [
        "// @proves s-abc123",
        "/* {#ut-abcdef} */ test(\"works\", () => {});",
        ""
      ].join( "\n" )
    }],
    vaCiter: [{
      sPath: "src/a.js",
      sText: [
        "// @implements s-abc123",
        "// @tested-by #ut-abcdef",
        "const a = 1;",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.vaMarker.map(( aMarker ) => aMarker.sId ))
    .toEqual([ "s-abc123" ]);
  expect( aModel.vaCodeRef.map(( aRef ) => ({
    sKind: aRef.sKind,
    sId: aRef.sId,
    sTestUnitId: aRef.sTestUnitId,
    sReason: aRef.sReason
  }))).toEqual([
    { sKind: "implements", sId: "s-abc123", sTestUnitId: undefined, sReason: null },
    { sKind: "tested-by", sId: null, sTestUnitId: "ut-abcdef", sReason: null }
  ]);
  expect( aModel.vaTestParsed[ 0 ].vaLink.map(( aLink ) => ({
    sId: aLink.sId, sReason: aLink.sReason
  }))).toEqual([{ sId: "s-abc123", sReason: null }]);
  expect( aModel.vaLinkAny.map(( aRef ) => aRef.sId )).toEqual([ "s-abc123" ]);
  expect( aModel.vaTestParsed[ 0 ].vaTestIdentity.map(( aIdentity ) => ({
    sId: aIdentity.sId, sKind: aIdentity.sKind, bWell: aIdentity.bWell
  }))).toEqual([{ sId: "ut-abcdef", sKind: "unit", bWell: true }]);

  const aDefaultFiles = aModel.aLines.hasher.aEnv.aFiles;
  expect( aDefaultFiles.fsKind( "src/unavailable.js" )).toBeNull();
  expect( aDefaultFiles.fsTextAt( "src/unavailable.js" )).toBeNull();
  expect( aDefaultFiles.fvsPathFile( "src" )).toEqual([]);
});

// @proves s-v7n4cz
/* {#ut-m6r2qv} */ test( "relationship model uses supplied records without discovering or reading project files", () => {
  const fUnexpectedRead = jest.fn(() => {
    throw new Error( "relationship model must not discover or read project files" );
  });
  const aFiles = {
    fsKind: fUnexpectedRead,
    fsTextAt: fUnexpectedRead,
    fvsPathFile: fUnexpectedRead,
    fbPathInSpec: () => false,
    fvaSpecCollection: () => ({ vsPath: [], sReason: "unused" })
  };
  const aModel = faModel({
    vaSpec: [{
      sPath: "virtual/specs/supplied.md",
      sText: "# Supplied\n\n* {#s-a1b2c3 <arch} Supplied statement.\n"
    }],
    vaTest: [],
    aFiles
  });

  expect( aModel.vaMarker.map(( aMarker ) => aMarker.sId )).toEqual([ "s-a1b2c3" ]);
  expect( fUnexpectedRead ).not.toHaveBeenCalled();
});

// @proves s-n67sod
// @proves s-v7vm5p
/* {#ut-70sly7} */ test( "indexes motive and guidance ids in one project namespace", () => {
  const aModel = faModel({
    vaSpec: [
      {
        sPath: "specs/motive.md",
        sText: "# Motive\n\n* {#m-abc123 <arch} First motive.\n"
      },
      {
        sPath: "intent/motive.md",
        sText: "# Intent\n\n* {#m-abc123 <arch} Duplicate motive.\n"
      },
      {
        sPath: "guidance/agent.md",
        sText: "# Guidance\n\n* {#g-abc123 for=fixer} Guidance.\n"
      }
    ],
    vaTest: []
  });

  expect( aModel.avaMarkerForBody.get( "abc123" ).map(( aMarker ) => (
    [ aMarker.sType, aMarker.sPath ]
  ))).toEqual([
    [ "m", "specs/motive.md" ],
    [ "m", "intent/motive.md" ],
    [ "g", "guidance/agent.md" ]
  ]);
});
