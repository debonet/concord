"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  faConfirmParsed, faEdited, fnInsertAt, fbUnitExactlyCoversGroup,
  fsReasonForLine, LinkWriter
} = require( "../scripts/link-propose-apply.js" );
const { faValidatedLines } = require(
  "../scripts/link-propose-apply-validation.js"
);

const fApplyFixture = (aTestExecution) => {
  const sRoot = fs.mkdtempSync( path.join( __dirname, "../../../tmp/link-apply-unit-" ));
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
  // The apply unit covers its plan and write behavior; link validation is tested separately.
  writer.fsReasonForPlan = () => null;
  return { sRoot, sSource, writer };
};

// @proves s-cba223
// @proves s-e77a44
// @proves s-68w9rn
// @proves s-mfht72
// @proves s-lqs3hw
// @proves s-yua8vz
// @proves s-b5n1yc
// @proves s-mk2wj9
/* {#ut-lf8s4j} */ test( "faEdited preserves existing references while adding new ones", () => {
  const sText = [
    "#!/usr/bin/env node",
    "// @implements s-aaaaa1@0000000",
    "// @tested-by #ut-existing",
    "const first = true;",
    "const second = true;",
    ""
  ].join( "\r\n" );
  const aEdited = faEdited({
    sPath: "src/app.js",
    sText,
    vaRef: [
      { nLine: 2, bFileWide: true },
      { nLine: 3, bFileWide: true }
    ],
    vsTargetImpl: [ "s-bbbbbb", "s-cccccc" ],
    vaTestAdd: [{
      nInsert: 5, sKind: "tested-by", sTarget: "#ut-newunit"
    }],
    vaTestSkip: [{ nInsert: 4, sTarget: "#ut-skipped" }]
  });

  expect( aEdited ).toEqual({
    sText: [
      "#!/usr/bin/env node",
      "// @implements s-aaaaa1@0000000",
      "// @tested-by #ut-existing",
      "// @implements s-bbbbbb",
      "// @implements s-cccccc",
      "const first = true;",
      "const second = true;",
      "// @tested-by #ut-newunit",
      ""
    ].join( "\r\n" ),
    vaChange: [
      {
        nLine: 4, sKind: "implements", sTarget: "s-bbbbbb",
        sOut: "+ @implements s-bbbbbb"
      },
      {
        nLine: 5, sKind: "implements", sTarget: "s-cccccc",
        sOut: "+ @implements s-cccccc"
      },
      {
        nLine: 8, sKind: "tested-by", sTarget: "#ut-newunit",
        sOut: "+ @tested-by #ut-newunit"
      }
    ],
    vaSkip: [{ nInsert: 4, sTarget: "#ut-skipped", nLine: 7 }]
  });
});

// @proves s-7rz4pu
/* {#ut-qu14fk} */ test( "change output prefixes each edit with its post-edit location", () => {
  const writer = Object.create( LinkWriter.prototype );
  expect([
    writer.fsOutForChange( "src/service.js", {
      nLine: 4, sOut: "+ @implements s-aaaaa1@1234567"
    }),
    writer.fsOutForChange( "src/service.js", {
      nLine: 7, sOut: "+ @implements s-aaaaa1"
    }),
    writer.fsOutForChange( "src/service.js", {
      nLine: 8, sOut: "+ @tested-by #ut-bbb222"
    })
  ]).toEqual([
    "src/service.js:4  + @implements s-aaaaa1@1234567",
    "src/service.js:7  + @implements s-aaaaa1",
    "src/service.js:8  + @tested-by #ut-bbb222"
  ]);
});

// @proves s-b2wi6l
/* {#ut-to8qng} */ test( "fsTextOnDisk reads current contents and reports a removed file as absent", () => {
  const aFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  try{
    expect( aFixture.writer.fsTextOnDisk( "src/service.js" ))
      .toBe( aFixture.sSource );
    const sChanged = "// another writer\n";
    fs.writeFileSync(
      path.join( aFixture.sRoot, "src", "service.js" ), sChanged
    );
    expect( aFixture.writer.fsTextOnDisk( "src/service.js" )).toBe( sChanged );
    fs.unlinkSync( path.join( aFixture.sRoot, "src", "service.js" ));
    expect( aFixture.writer.fsTextOnDisk( "src/service.js" )).toBe( null );
  } finally{
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }
});

// @proves s-6ch142
/* {#ut-fr090d} */ test( "tested-by planning passes due additions and skips to each file plan", () => {
  const writer = Object.create( LinkWriter.prototype );
  const vaRef = [{ sKind: "implements", sId: "s-aaaaa1" }];
  const aMissing = {
    vaAdd: [{ sKind: "tested-by", sTarget: "#ut-bbb222", nInsert: 1 }],
    vaSkip: []
  };
  const aSkip = {
    vaAdd: [],
    vaSkip: [{ sKind: "tested-by", sTarget: "#ut-ccc333", nInsert: 2 }]
  };
  writer.asTextForPath = new Map([
    [ "src/one.js", "one source\n" ], [ "src/two.js", "two source\n" ]
  ]);
  writer.fvaRefForPath = jest.fn(() => vaRef);
  writer.fvaTestMissing = jest.fn(( sPath ) => (
    sPath === "src/one.js" ? aMissing : aSkip
  ));
  writer.fbWritePlan = jest.fn();
  writer.fRefuse = jest.fn();

  writer.fTestedBy([ "src/one.js", "src/two.js" ]);

  expect( writer.fvaTestMissing.mock.calls ).toEqual([
    [ "src/one.js", new Set() ], [ "src/two.js", new Set() ]
  ]);
  expect( writer.fbWritePlan.mock.calls.map(( vaCall ) => vaCall[ 0 ]))
    .toEqual([
      {
        sPath: "src/one.js", sText: "one source\n", vaRef,
        vaRestamp: [], vsTargetImpl: [], vaTestAdd: aMissing.vaAdd,
        vaTestSkip: aMissing.vaSkip
      },
      {
        sPath: "src/two.js", sText: "two source\n", vaRef,
        vaRestamp: [], vsTargetImpl: [], vaTestAdd: aSkip.vaAdd,
        vaTestSkip: aSkip.vaSkip
      }
    ]);
  expect( writer.fbWritePlan ).toHaveBeenCalledTimes( 2 );
});

// @proves s-68w9rn
// @proves s-mfht72
/* {#ut-yhxthq} */ test( "header insertion follows the final reference and keeps a shebang first", () => {
  const vsLine = [
    "#!/usr/bin/env node",
    "// @implements s-aaaaa1@1234567",
    "// @tested-by #ut-bbb222",
    "// @checks i-cccccc@7654321",
    "const value = 1;"
  ];
  expect( fnInsertAt( vsLine, [
    { nLine: 2, bFileWide: true },
    { nLine: 3, bFileWide: true },
    { nLine: 4, bFileWide: true }
  ])).toBe( 4 );
  expect( fnInsertAt( vsLine, [])).toBe( 1 );
  expect( fnInsertAt([ "\"use strict\";", "const value = 1;" ], []))
    .toBe( 0 );
});

// @proves s-xhlwiw
// @proves s-l3ebxd
// @proves s-0riyhq
// @proves s-i97tx5
/* {#ut-xft0eq} */ test( "refusal classification distinguishes missing, duplicate, retyped, stale and non-code targets", () => {
  const aModel = { avaMarkerForId: new Map([
    [ "s-aaaaa1", [{ sType: "s", sHash: "1234567" }] ],
    [ "s-bbbbbb", [
      { sType: "s", sHash: "1234567" },
      { sType: "s", sHash: "1234567" }
    ] ],
    [ "d-dddddd", [{ sType: "d", sHash: "1234567" }] ]
  ]) };
  const asPathImpl = new Set([ "src/valid.js" ]);
  const fsReason = ( sId, sHash, sPath = "src/valid.js" ) => (
    fsReasonForLine( aModel, asPathImpl, { sId, sHash, sPath })
  );

  expect( fsReason( "s-missing", "1234567" )).toBe( "no such statement" );
  expect( fsReason( "s-bbbbbb", "1234567" )).toBe( "marked at 2 places" );
  expect( fsReason( "d-dddddd", "1234567" )).toBe( "not a statement" );
  expect( fsReason( "s-aaaaa1", "7654321" )).toBe( "stale proposal" );
  expect( fsReason( "s-aaaaa1", "1234567", "test/one.test.js" ))
    .toBe( "no implementation file" );
  expect( fsReason( "s-aaaaa1", "1234567" )).toBeNull();
});

// @proves s-pzjwup
// @proves s-cgc0vb
// @proves s-ck7s5x
// @proves s-gj3tfl
/* {#ut-vgyia2} */ test( "only distinct confirmed lines are accepted and refusals retain their source lines", () => {
  const aValidated = faValidatedLines({
    aModel: { avaMarkerForId: new Map([
      [ "s-aaaaa1", [{ sType: "s", sHash: "1234567" }] ]
    ]) },
    asPathImpl: new Set([ "src/valid.js" ]),
    fsPathRel: ( sPath ) => sPath,
    sPathConfirm: "confirm.txt",
    vaLine: [
      { nLine: 2, sVerdict: "y", sId: "s-missing", sHash: "1234567", sPath: "src/valid.js" },
      { nLine: 4, sVerdict: "y", sId: "s-aaaaa1", sHash: "7654321", sPath: "src/valid.js" },
      { nLine: 7, sVerdict: "y", sId: "s-aaaaa1", sHash: "1234567", sPath: "test/one.test.js" },
      { nLine: 8, sVerdict: "n", sId: "s-aaaaa1", sHash: "1234567", sPath: "src/valid.js" },
      { nLine: 9, sVerdict: "?", sId: "s-aaaaa1", sHash: "1234567", sPath: "src/valid.js" },
      { nLine: 10, sVerdict: "y", sId: "s-aaaaa1", sHash: "1234567", sPath: "src/valid.js" },
      { nLine: 11, sVerdict: "y", sId: "s-aaaaa1", sHash: "1234567", sPath: "src/valid.js" }
    ]
  });
  expect( aValidated.vaAccepted ).toEqual([{
      nLine: 10, sVerdict: "y", sId: "s-aaaaa1", sHash: "1234567",
      sPath: "src/valid.js"
    }]);
  expect( aValidated.vaRefused ).toEqual([
    { sWhere: "confirm.txt:2", sReason: "no such statement" },
    { sWhere: "confirm.txt:4", sReason: "stale proposal" },
    { sWhere: "confirm.txt:7", sReason: "no implementation file" }
  ]);
});

// @proves s-6bjsoh
// @proves s-ilzqd7
/* {#ut-bw8hxh} */ test( "measured group coverage rejects a group containing executable lines the unit missed", () => {
  const aMeasurement = { vaRegion: [
    { sPath: "src/target.js", nFirst: 2, nLast: 4, vnUnit: [ 1 ] },
    { sPath: "src/other.js", nFirst: 1, nLast: 8, vnUnit: [ 1 ] }
  ] };
  const aGroup = { nStart: 2, nEnd: 5 };
  expect( fbUnitExactlyCoversGroup(
    aMeasurement, "src/target.js", aGroup, new Set([ 2, 3, 4 ])
  )).toBe( true );
  expect( fbUnitExactlyCoversGroup(
    aMeasurement, "src/target.js", aGroup, new Set([ 2, 4 ])
  )).toBe( false );
});

// @proves s-ilzqd7
// @proves s-e77a44
// @proves s-bt0p38
// @proves s-491kbz
// @proves s-6ch142
// @proves s-aok5ze
// @proves s-rzukyl
/* {#ut-qowa2k} */ test( "an unrepresentable measured group is returned as a skip", () => {
  const aFixture = fApplyFixture({
    aMeasurement: { vaRegion: [
      { sPath: "src/service.js", nFirst: 1, nLast: 2, vnUnit: [ 1 ] }
    ] },
    aasLineForId: new Map([[ "ut-bbb222", new Map([
      [ "src/service.js", new Set([ 1 ]) ]
    ]) ]]),
    aasProofForId: new Map([[ "ut-bbb222", new Set([ "s-aaaaa1" ]) ]])
  });
  const sSource = "const value = 1;\nmodule.exports = value;\n";
  fs.writeFileSync( path.join( aFixture.sRoot, "src", "service.js" ), sSource );
  aFixture.writer.asTextForPath.set( "src/service.js", sSource );
  aFixture.writer.fvaRefForPath = () => [{
    sKind: "implements", sReason: null, sId: "s-aaaaa1",
    nLine: 1, nSourceStartLine: 1, nSourceEndLine: 3, bFileWide: false
  }];
  aFixture.writer.fasIdResolving = () => new Set([ "s-aaaaa1" ]);

  try{
    expect( aFixture.writer.fvaTestMissing( "src/service.js", new Set()) )
      .toEqual({
        vaAdd: [],
        vaSkip: [{
          nInsert: 1, sKind: "tested-by", sTarget: "#ut-bbb222",
          sPath: "src/service.js"
        }]
      });
    aFixture.writer.evidence.aTestExecution.aMeasurement.vaRegion[ 0 ].nLast = 1;
    expect( aFixture.writer.fvaTestMissing( "src/service.js", new Set()) )
      .toEqual({
        vaAdd: [{ nInsert: 1, sKind: "tested-by", sTarget: "#ut-bbb222" }],
        vaSkip: []
      });
    const aTestExecution = aFixture.writer.evidence.aTestExecution;
    const aasLineForPath = aTestExecution.aasLineForId.get( "ut-bbb222" );
    aTestExecution.aasLineForId.set( "ut-bbb222", new Map());
    expect( aFixture.writer.fvaTestMissing( "src/service.js", new Set()) )
      .toEqual({ vaAdd: [], vaSkip: [] });
    aTestExecution.aasLineForId.set( "ut-bbb222", aasLineForPath );
    aTestExecution.aasProofForId.set( "ut-bbb222", new Set());
    expect( aFixture.writer.fvaTestMissing( "src/service.js", new Set()) )
      .toEqual({ vaAdd: [], vaSkip: [] });
  } finally{
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }
});

// @proves s-i3n7xx
// @proves s-0m5r6m
// @proves s-pyr21s
/* {#ut-uxf5ku} */ test( "apply writes caller-confirmed y lines only, skips refused lines, and adds measured unit links", () => {
  const vaLine = [{
    nLine: 1, sVerdict: "y", sId: "s-aaaaa1", sHash: "1234567",
    sPath: "src/service.js"
  }];
  const aNoMeasurement = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const aMeasured = fApplyFixture({
    aMeasurement: { vaRegion: [{
      sPath: "src/service.js", nFirst: 1, nLast: 1, vnUnit: [ 1 ]
    }] },
    aasLineForId: new Map([[ "ut-bbb222", new Map([
      [ "src/service.js", new Set([ 1 ]) ]
    ]) ]]),
    aasProofForId: new Map([[ "ut-bbb222", new Set([ "s-aaaaa1" ]) ]])
  });
  const aPending = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const aPartial = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const aHeld = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });

  try{
    // The writer has no proposal list: an explicit y from the caller is
    // sufficient to apply this valid implementation reference.
    aNoMeasurement.writer.fApply( "confirm.txt", vaLine );
    expect( fs.readFileSync(
      path.join( aNoMeasurement.sRoot, "src", "service.js" ), "utf8"
    )).toBe( "// @implements s-aaaaa1\n" + aNoMeasurement.sSource );
    expect( aNoMeasurement.writer.acCount.tested ).toBe( 0 );

    aPending.writer.fApply( "confirm.txt", [
      { ...vaLine[ 0 ], nLine: 2, sVerdict: "n" },
      { ...vaLine[ 0 ], nLine: 3, sVerdict: "?" }
    ]);
    expect( fs.readFileSync(
      path.join( aPending.sRoot, "src", "service.js" ), "utf8"
    )).toBe( aPending.sSource );
    expect( aPending.writer.acCount.added ).toBe( 0 );

    aPartial.writer.fApply( "confirm.txt", [
      { ...vaLine[ 0 ], nLine: 1, sPath: "src/missing.js" },
      { ...vaLine[ 0 ], nLine: 2 }
    ]);
    expect( fs.readFileSync(
      path.join( aPartial.sRoot, "src", "service.js" ), "utf8"
    )).toBe( "// @implements s-aaaaa1\n" + aPartial.sSource );
    expect( aPartial.writer.vsOut ).toEqual([
      "confirm.txt:1  refused: no implementation file",
      "src/service.js:1  + @implements s-aaaaa1"
    ]);
    expect( aPartial.writer.acCount ).toEqual({
      added: 1, restamped: 0, tested: 0, skipped: 0, refused: 1
    });

    const sHeld = "// @implements s-aaaaa1@1234567\n" + aHeld.sSource;
    fs.writeFileSync( path.join( aHeld.sRoot, "src", "service.js" ), sHeld );
    aHeld.writer.asTextForPath.set( "src/service.js", sHeld );
    aHeld.writer.aModel.aLines.vaCodeRef = [{
      sPath: "src/service.js", sKind: "implements", sId: "s-aaaaa1",
      sStamp: "1234567", sReason: null
    }];
    aHeld.writer.fApply( "confirm.txt", vaLine );
    expect( fs.readFileSync(
      path.join( aHeld.sRoot, "src", "service.js" ), "utf8"
    )).toBe( sHeld );
    expect( aHeld.writer.acCount.added ).toBe( 0 );

    aMeasured.writer.fApply( "confirm.txt", vaLine );
    expect( fs.readFileSync(
      path.join( aMeasured.sRoot, "src", "service.js" ), "utf8"
    )).toBe(
      "// @implements s-aaaaa1\n// @tested-by #ut-bbb222\n"
        + aMeasured.sSource
    );
    expect( aMeasured.writer.acCount.tested ).toBe( 1 );
  } finally{
    fs.rmSync( aNoMeasurement.sRoot, { recursive: true, force: true });
    fs.rmSync( aMeasured.sRoot, { recursive: true, force: true });
    fs.rmSync( aPending.sRoot, { recursive: true, force: true });
    fs.rmSync( aPartial.sRoot, { recursive: true, force: true });
    fs.rmSync( aHeld.sRoot, { recursive: true, force: true });
  }
});

// @proves s-q2lggv
// @proves s-u6bn4k
/* {#ut-6fwz6z} */ test( "confirm parser accepts all verdicts and ignores blank, comment and trailing text", () => {
  expect( faConfirmParsed(
    "# contex\r\n"
      + "\r\n"
      + "y s-aaaaa1 hash=1234567 src/yes.js trailing tex\r\n"
      + "n s-bbbbbb hash=abcdef0 src/no.css\r\n"
      + "? s-cccccc hash=7654321 src/maybe.html\r\n"
      + "   "
  )).toEqual({
    vaLine: [
      { nLine: 3, sVerdict: "y", sId: "s-aaaaa1", sHash: "1234567", sPath: "src/yes.js" },
      { nLine: 4, sVerdict: "n", sId: "s-bbbbbb", sHash: "abcdef0", sPath: "src/no.css" },
      { nLine: 5, sVerdict: "?", sId: "s-cccccc", sHash: "7654321", sPath: "src/maybe.html" }
    ],
    vaBad: []
  });
});

// @proves s-d8a5fe
// @proves s-97oh4r
// @proves s-b2wi6l
/* {#ut-4kpnew} */ test( "plan validation classifies an unresolved edit as a refusal", () => {
  const aFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const aPlan = {
    sPath: "src/service.js", sText: aFixture.sSource, vsTargetImpl: []
  };
  const aEdited = {
    sText: "// invalid replacement\n",
    vaChange: [{
      nLine: 1, sKind: "implements", sTarget: "s-aaaaa1@7654321"
    }]
  };
  const fbEditedResolves = jest.fn(() => false);
  const fbCanPlaceHeader = jest.fn(() => false);

  try{
    expect( LinkWriter.prototype.fsReasonForPlan.call(
      aFixture.writer, aPlan, aEdited, fbEditedResolves
    )).toBe( "would not resolve" );
    expect( fbEditedResolves ).toHaveBeenCalledWith(
      aFixture.writer.aModel, aPlan.sPath, aEdited, undefined
    );

    expect( LinkWriter.prototype.fsReasonForPlan.call(
      aFixture.writer,
      { ...aPlan, sPath: "src/charset.css", sText: "@charset \"UTF-8\";\n",
        vsTargetImpl: [ "s-aaaaa1@1234567" ] },
      { sText: "", vaChange: [] }, undefined, fbCanPlaceHeader
    )).toBe( "no header place" );
    expect( fbCanPlaceHeader ).toHaveBeenCalledWith(
      "src/charset.css", "@charset \"UTF-8\";\n"
    );

    const sChanged = "// another writer\n";
    fs.writeFileSync(
      path.join( aFixture.sRoot, "src", "service.js" ), sChanged
    );
    expect( LinkWriter.prototype.fsReasonForPlan.call(
      aFixture.writer,
      aPlan,
      { sText: "// planned edit\n", vaChange: [] },
      jest.fn(() => true)
    )).toBe( "changed during run" );
    expect( fs.readFileSync(
      path.join( aFixture.sRoot, "src", "service.js" ), "utf8"
    )).toBe( sChanged );
  } finally{
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }
});

// @proves s-lqs3hw
// @proves s-bt0p38
/* {#ut-v1niv4} */ test( "write plan refuses invalid changes, preserves other directives, and reports skips", () => {
  const aFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const sPath = "src/service.js";
  const sBefore = fs.readFileSync(
    path.join( aFixture.sRoot, sPath ), "utf8"
  );
  const aEdited = {
    sText: "// invalid replacement\n",
    vaChange: [{
      nLine: 1, sKind: "implements", sTarget: "s-aaaaa1@7654321"
    }],
    vaSkip: []
  };
  const fWrite = jest.spyOn( fs, "writeFileSync" );
  const fRefused = jest.fn();
  aFixture.writer.fsReasonForPlan = () => "would not resolve";

  try{
    aFixture.writer.fbWritePlan({ sPath }, fRefused, () => aEdited );

    expect( fRefused ).toHaveBeenCalledWith( "would not resolve" );
    expect( fWrite ).not.toHaveBeenCalled();
    expect( fs.readFileSync(
      path.join( aFixture.sRoot, sPath ), "utf8"
    )).toBe( sBefore );
    fRefused.mockClear();

    const sSource = [
      "// @implements s-aaaaa1@0000000",
      "// @checks i-bbbbbb@7654321",
      "// @proves s-cccccc@2222222",
      "// @guards g-dddddd@3333333",
      "// @spec specs/source.md",
      "// @follows g-eeeeee@4444444",
      "const value = 1;",
      ""
    ].join( "\n" );
    const sWritten = [
      "// @implements s-dddddd",
      "// @implements s-aaaaa1@0000000",
      "// @checks i-bbbbbb@7654321",
      "// @proves s-cccccc@2222222",
      "// @guards g-dddddd@3333333",
      "// @spec specs/source.md",
      "// @follows g-eeeeee@4444444",
      "const value = 1;",
      ""
    ].join( "\n" );
    fs.writeFileSync( path.join( aFixture.sRoot, sPath ), sSource );
    fWrite.mockClear();
    aFixture.writer.fsReasonForPlan = () => null;
    const aValidEdit = {
      sText: sWritten,
      vaChange: [
        { nLine: 1, sKind: "implements",
          sOut: "+ @implements s-dddddd" }
      ],
      vaSkip: []
    };
    aFixture.writer.fbWritePlan({ sPath, sText: sSource }, fRefused,
      () => aValidEdit );
    expect( fs.readFileSync(
      path.join( aFixture.sRoot, sPath ), "utf8"
    )).toBe( sWritten );
    expect( fRefused ).not.toHaveBeenCalled();
    expect( aFixture.writer.acCount ).toEqual({
      added: 1, restamped: 0, tested: 0, skipped: 0, refused: 0
    });

    const aSkippedEdit = {
      sText: sWritten,
      vaChange: [],
      vaSkip: [{ nLine: 7, sTarget: "#ut-bbb222" }]
    };
    aFixture.writer.fbWritePlan({ sPath, sText: sWritten }, fRefused,
      () => aSkippedEdit );
    expect( fWrite ).toHaveBeenCalledTimes( 1 );
    expect( fs.readFileSync(
      path.join( aFixture.sRoot, sPath ), "utf8"
    )).toBe( sWritten );
    expect( aFixture.writer.vsOut.at( -1 )).toBe(
      "src/service.js:7  skipped @tested-by #ut-bbb222  "
        + "cannot express measured region without widening"
    );
    expect( aFixture.writer.acCount ).toEqual({
      added: 1, restamped: 0, tested: 0, skipped: 1, refused: 0
    });
  } finally{
    fWrite.mockRestore();
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }
});

// @proves s-yua8vz
// @proves s-b5n1yc
// @proves s-4qpv8c
// @proves s-mk2wj9
/* {#ut-wq7fnx} */ test( "faPlanForLines skips existing references and deduplicates new targets", () => {
  const aFixture = fApplyFixture({
    aMeasurement: null,
    aasLineForId: new Map(),
    aasProofForId: new Map()
  });
  const writer = aFixture.writer;
  const vaLine = [{ sId: "s-aaaaa1", sHash: "1234567" }];
  const fMissing = jest.spyOn( writer, "fvaTestMissing" )
    .mockReturnValue({ vaAdd: [], vaSkip: [] });

  try{
    jest.spyOn( writer, "fasIdResolving" )
      .mockReturnValue( new Set([ "s-aaaaa1" ]) );
    jest.spyOn( writer, "fvaRefForPath" ).mockReturnValue([{
      sKind: "implements", sTarget: "s-aaaaa1", sStamp: "1234567",
      sReason: null, nLine: 1
    }]);
    const aResolving = writer.faPlanForLines( "src/service.js", vaLine );
    expect( aResolving.vaLineWrite ).toEqual([]);
    expect( aResolving.vaRestamp ).toEqual([]);
    expect( aResolving.vsTargetImpl ).toEqual([]);
    expect( fMissing ).not.toHaveBeenCalled();

    writer.fasIdResolving.mockReturnValue( new Set());
    writer.fvaRefForPath.mockReturnValue([{
      sKind: "implements", sTarget: "s-aaaaa1", sStamp: "0000000",
      sReason: "stale hash", nLine: 1
    }]);
    const aStale = writer.faPlanForLines( "src/service.js", vaLine );
    expect( aStale.vaRestamp ).toEqual([]);
    expect( aStale.vsTargetImpl ).toEqual([]);
    const aStaleEdit = faEdited({
      ...aStale,
      sText: "// @implements s-aaaaa1@0000000\nconst value = 1;\n"
    });
    expect( aStaleEdit.sText).toBe(
      "// @implements s-aaaaa1@0000000\nconst value = 1;\n"
    );

    writer.fvaRefForPath.mockReturnValue([]);
    const aNew = writer.faPlanForLines( "src/service.js", [
      vaLine[ 0 ], vaLine[ 0 ]
    ]);
    expect( aNew.vsTargetImpl ).toEqual([ "s-aaaaa1" ]);
    expect( faEdited({
      ...aNew, sText: "const value = 1;\n"
    }).sText ).toBe( "// @implements s-aaaaa1\nconst value = 1;\n" );
    expect( fMissing ).toHaveBeenCalledWith(
      "src/service.js", new Set([ "s-aaaaa1" ])
    );
  } finally{
    fs.rmSync( aFixture.sRoot, { recursive: true, force: true });
  }
});

// @proves s-d8a5fe
// @proves s-6901e1
/* {#ut-9o8g9z} */ test( "edit validation refuses unresolved additions and incorrect replacement targets", () => {
  const vaResolved = [
    {
      nLine: 1, sKind: "implements", sId: "s-aaaaa1", sStamp: "1234567",
      sReason: null
    },
    {
      nLine: 2, sKind: "implements", sId: "s-aaaaa1", sStamp: "0000000",
      sReason: "stale hash"
    }
  ];
  const { fbEditResolves } = require( "../scripts/link-propose-apply.js" );
  const aModel = { vaTestParsed: [] };
  const fvaResolvedReference = () => vaResolved;
  expect( fbEditResolves( aModel, "src/service.js", {
    sText: "", vaChange: [{
      nLine: 1, sKind: "implements", sTarget: "s-aaaaa1"
    }]
  }, fvaResolvedReference )).toBe( true );
  expect( fbEditResolves( aModel, "src/service.js", {
    sText: "", vaChange: [{
      nLine: 2, sKind: "implements", sTarget: "s-aaaaa1"
    }]
  }, fvaResolvedReference )).toBe( false );
  expect( fbEditResolves( aModel, "src/service.js", {
    sText: "", vaChange: [{
      nLine: 1, sKind: "implements", sTarget: "s-bbbbbb@1234567"
    }]
  }, fvaResolvedReference )).toBe( false );
});

// @proves s-6cz8na
/* {#ut-zvaax3} */ test( "LinkWriter stores its code-reference resolver and selects resolved implementation references by path", () => {
  const fResolve = () => [];
  const aRefImpl = {
    sPath: "src/service.js", sKind: "implements", sReason: null,
    sId: "s-aaaaa1"
  };
  const aRefMisplaced = {
    sPath: "src/service.js", sKind: "implements", sReason: "misplaced",
    sId: "s-bbbbbb"
  };
  const aRefOther = {
    sPath: "src/other.js", sKind: "implements", sReason: null,
    sId: "s-cccccc"
  };
  const aRefTest = {
    sPath: "src/service.js", sKind: "tested-by", sReason: null,
    sId: "#ut-existing"
  };
  const writer = new LinkWriter({
    sDirRoot: "/project",
    aModel: {
      aLines: { vaCodeRef: [ aRefImpl, aRefMisplaced, aRefOther, aRefTest ] }
    },
    asTextForPath: new Map(),
    asPathImpl: new Set(),
    evidence: {},
    fvaCodeReferenceResolved: fResolve
  });

  expect( writer.fvaCodeReferenceResolved ).toBe( fResolve );
  expect( writer.fsPathRel( "src/../src/service.js" )).toBe( "src/service.js" );
  expect( writer.fvaRefForPath( "src/service.js" )).toEqual([
    aRefImpl, aRefTest
  ]);
  expect( writer.fasIdResolving( "src/service.js" )).toEqual(
    new Set([ "s-aaaaa1" ])
  );
});
