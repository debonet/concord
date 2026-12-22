"use strict";

const { fvaResolvedCodeReference } = require(
  "./implementation-reference-test-api.js"
);
const { fsHashForText } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-text-identity.js" );

const sCheckText = "The operator can inspect the stored check.";
const sImplementationText = "The stored check resolves in this code.";
const aCheck = {
  sId: "i-chk001", sType: "i", sHash: fsHashForText( sCheckText ),
  sText: sCheckText, sPath: "intent/checks.md", nLine: 4
};
const aImplementation = {
  sId: "s-impl01", sType: "s",
  sHash: fsHashForText( sImplementationText ),
  sText: sImplementationText, sPath: "specs/checks.md", nLine: 4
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

// @proves s-4hsltb
/* {#it-ovl6oa} */ test( "accepts tested-by links to the code regions a test proves", () => {
  const vaTestParsed = [{
    sPath: "test/no-proof.test.js",
    vaCall: [{
      sKind: "test", sUnitId: "ut-nope01", sTestKind: "unit",
      nStart: 1, nEnd: 20
    }],
    vaLink: [], vaImplements: [], vaRefMisplaced: []
  }];
  const sTestedByCode = [
    "// @implements s-impl01@" + aImplementation.sHash,
    "// @tested-by #ut-nope01",
    "const implementation = true;",
    ""
  ].join( "\n" );
  expect( fvaResolvedCodeReference( fModel(
    sTestedByCode, vaTestParsed, [ aImplementation ]
  )).map(( aRef ) => [ aRef.sKind, aRef.sReason ])).toEqual([
    [ "implements", null ],
    [ "tested-by", "named test unit proves no statement implemented in this region" ]
  ]);

  const aIntegration = {
    sPath: "test/integration.test.js",
    vaCall: [{
      sKind: "test", sUnitId: "it-chk001", sTestKind: "integration",
      nStart: 3, nEnd: 4
    }],
    vaLink: [ "s-impl01", "s-impl02" ].map((sId) => ({
      sReason: null, nRegionStart: 3, nRegionEnd: 4,
      sId, aStmt: { sId }
    })),
    vaImplements: [], vaRefMisplaced: []
  };
  const aImplementationTwoText = "Another integrated behavior is here.";
  const aImplementationTwo = {
    sId: "s-impl02", sType: "s",
    sHash: fsHashForText( aImplementationTwoText ),
    sText: aImplementationTwoText, sPath: "specs/another.md", nLine: 4
  };
  const fIntegrationCode = ( aSpec ) => [
    "// @implements s-impl01@" + aImplementation.sHash,
    "// @tested-by #it-chk001",
    "const implementation = true;"
  ].map((sLine) => sLine.replace(
    "s-impl01@" + aImplementation.sHash,
    aSpec.sId + "@" + aSpec.sHash
  )).concat(
    ""
  ).join( "\n" );
  const aIntegrationModel = fModel(
    fIntegrationCode( aImplementation ), [ aIntegration ],
    [ aCheck, aImplementation, aImplementationTwo ]
  );
  aIntegrationModel.vaCode.push({
    sPath: "src/other.js", sText: fIntegrationCode( aImplementationTwo )
  });
  aIntegrationModel.vaCode[ 0 ].sPath = "src/checks.js";
  expect( fvaResolvedCodeReference( aIntegrationModel ).map(( aRef ) => (
    [ aRef.sKind, aRef.sPath, aRef.sId, aRef.sReason ]
  ))).toEqual([
    [ "implements", "src/checks.js", "s-impl01", null ],
    [ "tested-by", "src/checks.js", null, null ],
    [ "implements", "src/other.js", "s-impl02", null ],
    [ "tested-by", "src/other.js", null, null ]
  ]);
});
