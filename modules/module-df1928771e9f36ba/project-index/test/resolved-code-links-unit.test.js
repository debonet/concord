"use strict";

const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fvaResolvedCodeReference } = require(
  "../../../../test/implementation-reference-test-api.js"
);

const sCheckText = "The operator can inspect the stored check.";
const aCheck = {
  sId: "i-chk001", sType: "i", sHash: fsHashForText( sCheckText ),
  sText: sCheckText, sPath: "intent/checks.md", nLine: 4
};

const fModel = ( sCode, vaTestParsed = [], vaMarker = [ aCheck ]) => ({
  vaCode: [{ sPath: "src/checks.js", sText: sCode }],
  vaTestParsed,
  avaMarkerForId: vaMarker.reduce(( maMarker, aLine ) => {
    maMarker.set( aLine.sId, ( maMarker.get( aLine.sId ) || []).concat( aLine ));
    return maMarker;
  }, new Map()),
  avaMarkerForBody: new Map()
});

// @proves s-bqioq5
/* {#ut-b3v745} */ test( "resolves check links to their checks and rejects bad targets or proof", () => {
  const sCheckRef = "// @checks i-chk001@" + aCheck.sHash + "\n"
    + "const supported = true;\n";
  const aResolvedCheck = fvaResolvedCodeReference( fModel( sCheckRef ));
  expect( aResolvedCheck ).toEqual([
    expect.objectContaining({
      sKind: "checks", sId: "i-chk001", sReason: null,
      bFileWide: true, nSourceStartLine: 1, nSourceEndLine: 3
    })
  ]);

  expect( fvaResolvedCodeReference( fModel(
    "// @checks i-chk001@0000000\nconst stale = true;\n"
  ))).toEqual([
    expect.objectContaining({
      sKind: "checks", sPath: "src/checks.js", nLine: 1,
      sTarget: "i-chk001", sId: "i-chk001", sReason: "stale hash"
    })
  ]);

  expect( fvaResolvedCodeReference( fModel(
    "// @checks malformed\nconst malformed = true;\n"
  ))).toEqual([
    expect.objectContaining({
      sKind: "checks", sPath: "src/checks.js", nLine: 1,
      sReason: "malformed"
    })
  ]);

  expect( fvaResolvedCodeReference( fModel(
    sCheckRef, [], [ aCheck, aCheck ]
  ))).toEqual([
    expect.objectContaining({
      sKind: "checks", sId: null,
      sReason: "statement id does not resolve uniquely"
    })
  ]);

});

// @proves s-4hsltb
// @proves s-x8xwmn
/* {#ut-avtzj3} */ test( "resolves an integration unit linked from multiple code files", () => {
  const aImplementationOne = {
    sId: "s-impl01", sType: "s", sHash: fsHashForText( "First behavior." ),
    sText: "First behavior.", sPath: "specs/a.md", nLine: 1
  };
  const aImplementationTwo = {
    sId: "s-impl02", sType: "s", sHash: fsHashForText( "Second behavior." ),
    sText: "Second behavior.", sPath: "specs/b.md", nLine: 1
  };
  const aIntegration = {
    sPath: "test/integration.test.js",
    vaCall: [{
      sKind: "test", sUnitId: "it-abc123", sTestKind: "integration",
      nStart: 3, nEnd: 4
    }],
    vaLink: [ aImplementationOne, aImplementationTwo ].map(( aStatement ) => ({
      sReason: null, nRegionStart: 3, nRegionEnd: 4,
      sId: aStatement.sId, aStmt: aStatement
    })),
    vaImplements: [], vaRefMisplaced: []
  };
  const fSourceFor = ( aStatement ) => [
    `// @implements ${aStatement.sId}@${aStatement.sHash}`,
    "// @tested-by #it-abc123",
    "const behavior = true;",
    ""
  ].join( "\n" );
  const aModel = fModel(
    fSourceFor( aImplementationOne ), [ aIntegration ],
    [ aCheck, aImplementationOne, aImplementationTwo ]
  );
  aModel.vaCode[ 0 ].sPath = "src/first.js";
  aModel.vaCode.push({
    sPath: "src/second.js", sText: fSourceFor( aImplementationTwo )
  });

  expect( fvaResolvedCodeReference( aModel )
    .filter(( aRef ) => aRef.sKind === "tested-by" )
    .map(( aRef ) => [ aRef.sPath, aRef.sTestUnitId, aRef.sTestKind, aRef.sReason ])
  ).toEqual([
    [ "src/first.js", "it-abc123", "integration", null ],
    [ "src/second.js", "it-abc123", "integration", null ]
  ]);

  aIntegration.vaLink = [];
  expect( fvaResolvedCodeReference( aModel )
    .filter(( aRef ) => aRef.sKind === "tested-by" )
    .map(( aRef ) => aRef.sReason )
  ).toEqual([
    "named test unit proves no statement implemented in this region",
    "named test unit proves no statement implemented in this region"
  ]);
});
