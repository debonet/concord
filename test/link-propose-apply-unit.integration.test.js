"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { LinkWriter } = require( "../modules/module-df1928771e9f36ba/scripts/link-propose-apply.js" );

const fApplyFixture = ( aTestExecution ) => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../tmp/link-apply-unit-integration-" )
  );
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  const sSource = "module.exports = 1;\n";
  fs.writeFileSync( path.join( sRoot, "src", "service.js" ), sSource );
  const aModel = {
    aLines: { vaCodeRef: [] },
    avaMarkerForId: new Map([[ "s-aaaaa1", [{ sType: "s", sHash: "1234567" }] ]])
  };
  const writer = new LinkWriter({
    sDirRoot: sRoot,
    aModel,
    asTextForPath: new Map([[ "src/service.js", sSource ]]),
    asPathImpl: new Set([ "src/service.js" ]),
    evidence: { aTestExecution }
  });
  writer.fsReasonForPlan = () => null;
  return { sRoot, sSource, writer };
};

// @proves s-lqs3hw
// @proves s-bt0p38
/* {#it-xvb95m} */ test( "write plan only adds references and keeps other directives", () => {
  const aFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const sSource = [
    "// @implements s-aaaaa1@0000000",
    "// @checks i-bbbbbb@7654321",
    "// @proves s-cccccc@2222222",
    "const value = 1;",
    ""
  ].join( "\n" );
  const aPlan = {
    sPath: "src/service.js",
    sText: sSource,
    vaRef: [],
    vsTargetImpl: [ "s-dddddd" ],
    vaTestAdd: [],
    vaTestSkip: [{ nInsert: 3, sTarget: "#ut-bbb222" }]
  };
  let sRefusal = null;
  try{
    aFixture.writer.fbWritePlan( aPlan, ( sReason ) => { sRefusal = sReason; });
    expect( sRefusal ).toBe( null );
    expect( fs.readFileSync(
      path.join( aFixture.sRoot, "src", "service.js" ), "utf8"
    )).toBe([
      "// @implements s-dddddd",
      "// @implements s-aaaaa1@0000000",
      "// @checks i-bbbbbb@7654321",
      "// @proves s-cccccc@2222222",
      "const value = 1;",
      ""
    ].join( "\n" ));
    expect( aFixture.writer.acCount ).toEqual({
      added: 1, restamped: 0, tested: 0, skipped: 1, refused: 0
    });
    expect( aFixture.writer.fsReport()).toContain(
      "src/service.js:5  skipped @tested-by #ut-bbb222  "
        + "cannot express measured region without widening"
    );
  } finally{
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }
});

// @proves s-6ch142
/* {#it-qsnfih} */ test( "--tested-by adds a due unit reference to the matching implementation region", () => {
  const sSource = [
    "// @implements s-aaaaa1@1234567",
    "function fzService(){ return 1; }",
    ""
  ].join( "\n" );
  const sTestSentinel = "test file stays untouched\n";
  const sRoot = fs.mkdtempSync( path.join(
    __dirname, "../tmp/link-apply-tested-by-unit-"
  ));
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "src", "service.js" ), sSource );
  fs.writeFileSync( path.join( sRoot, "test", "service.test.js" ), sTestSentinel );
  const writer = new LinkWriter({
    sDirRoot: sRoot,
    aModel: { aLines: { vaCodeRef: [{
      sPath: "src/service.js", sKind: "implements", sId: "s-aaaaa1",
      sStamp: "1234567", sReason: null, nLine: 1,
      nSourceStartLine: 2, nSourceEndLine: 3, bFileWide: false
    }] } },
    asTextForPath: new Map([[ "src/service.js", sSource ]]),
    asPathImpl: new Set([ "src/service.js" ]),
    evidence: { aTestExecution: {
      aMeasurement: { vaRegion: [{
        sPath: "src/service.js", nFirst: 2, nLast: 2, vnUnit: [ 1 ]
      }] },
      aasLineForId: new Map([[ "ut-bbb222", new Map([
        [ "src/service.js", new Set([ 2 ]) ]
      ]) ]]),
      aasProofForId: new Map([[ "ut-bbb222", new Set([ "s-aaaaa1" ]) ]])
    } }
  });
  writer.fsReasonForPlan = () => null;

  try{
    writer.fTestedBy([ "src/service.js" ]);
    expect( fs.readFileSync(
      path.join( sRoot, "src", "service.js" ), "utf8"
    )).toBe(
      "// @implements s-aaaaa1@1234567\n// @tested-by #ut-bbb222\n"
        + "function fzService(){ return 1; }\n"
    );
    expect( fs.readFileSync(
      path.join( sRoot, "test", "service.test.js" ), "utf8"
    )).toBe( sTestSentinel );
    expect( writer.acCount ).toEqual({
      added: 0, restamped: 0, tested: 1, skipped: 0, refused: 0
    });
    expect( writer.fsReport()).toContain(
      "Applied: 0 added, 0 re-stamped, 1 tested-by, 0 skipped, 0 refused"
    );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-5eou7w
// @proves s-cba223
// @proves s-e77a44
// @proves s-68w9rn
// @proves s-mfht72
// @proves s-lqs3hw
// @proves s-bt0p38
/* {#it-24ue0i} */ test( "write plan adds confirmed links and preserves legacy stamped links", () => {
  const aFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const sSource = [
    "#!/usr/bin/env node",
    "// @implements s-aaaaa1@0000000",
    "// @checks i-bbbbbb@7654321",
    "// @proves s-cccccc@2222222",
    "// @guards i-dddddd@7654321",
    "// @spec s-eeeeee@7654321",
    "// @follows g-ffffff@7654321",
    "const value = 1;",
    ""
  ].join( "\r\n" );
  const aPlan = {
    sPath: "src/service.js",
    sText: sSource,
    vaRef: [
      { nLine: 2, bFileWide: true },
      { nLine: 3, bFileWide: true }
    ],
    vsTargetImpl: [ "s-dddddd" ],
    vaTestAdd: [{
      sKind: "tested-by",
      sTarget: "#ut-bbb222",
      nInsert: 4
    }],
    vaTestSkip: []
  };
  try{
    aFixture.writer.fbWritePlan( aPlan, ( sReason ) => {
      throw new Error( sReason );
    });

    expect( fs.readFileSync(
      path.join( aFixture.sRoot, "src", "service.js" ), "utf8"
    )).toBe([
      "#!/usr/bin/env node",
      "// @implements s-aaaaa1@0000000",
      "// @checks i-bbbbbb@7654321",
      "// @implements s-dddddd",
      "// @proves s-cccccc@2222222",
      "// @tested-by #ut-bbb222",
      "// @guards i-dddddd@7654321",
      "// @spec s-eeeeee@7654321",
      "// @follows g-ffffff@7654321",
      "const value = 1;",
      ""
    ].join( "\r\n" ));
    expect( aFixture.writer.vsOut ).toEqual([
      "src/service.js:4  + @implements s-dddddd",
      "src/service.js:6  + @tested-by #ut-bbb222"
    ]);
    expect( aFixture.writer.acCount ).toEqual({
      added: 1, restamped: 0, tested: 1, skipped: 0, refused: 0
    });
  } finally{
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }

  const aSkipFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const sSkipPath = path.join( aSkipFixture.sRoot, "src", "service.js" );
  const sSkipBefore = fs.readFileSync( sSkipPath, "utf8" );
  const fWrite = jest.spyOn( fs, "writeFileSync" );
  const fRefused = jest.fn();
  try{
    expect( aSkipFixture.writer.fbWritePlan({ sPath: "src/service.js" },
      fRefused, () => ({
        sText: "should not be written\n", vaChange: [],
        vaSkip: [{ nLine: 2, sTarget: "#ut-bbb222" }]
      }))).toBe( true );
    expect( fWrite ).not.toHaveBeenCalled();
    expect( fs.readFileSync( sSkipPath, "utf8" )).toBe( sSkipBefore );
    expect( fRefused ).not.toHaveBeenCalled();
    expect( aSkipFixture.writer.vsOut ).toEqual([
      "src/service.js:2  skipped @tested-by #ut-bbb222  "
        + "cannot express measured region without widening"
    ]);
    expect( aSkipFixture.writer.acCount ).toEqual({
      added: 0, restamped: 0, tested: 0, skipped: 1, refused: 0
    });
  } finally{
    fWrite.mockRestore();
    fs.rmSync( aSkipFixture.sRoot, { recursive: true, force: true });
  }
});
