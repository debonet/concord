"use strict";

const { faReviewContext } = require( "../scripts/link-refine.js" );

// @proves s-acolcs
/* {#ut-ks1ikw} */ test( "check review context includes the interactive check text", () => {
  const sCheck = "Do: inspect the record. Look for: the expected status.";
  const aModel = {
    vaCode: [{ sPath: "src/record.js", sText: "implementation source" }],
    vaTestParsed: [],
    avaMarkerForId: new Map([[ "i-check01", [{ sText: sCheck }]]]),
    aLines: { vaImplements: [] }
  };
  const aContext = faReviewContext( aModel, {
    sReviewId: "link-1234567890abcdef",
    sKind: "checks", sTarget: "i-check01", sId: "i-check01",
    sReason: null, sPath: "src/record.js", nLine: 2,
    nSourceStartLine: 1, nSourceEndLine: 3
  }, false );

  expect( aContext ).toMatchObject({
    relationship: "checks",
    target: "i-check01",
    linked_text: sCheck,
    source: "implementation source"
  });
});

// @proves s-ypij1e
/* {#ut-714ygy} */ test( "implementation review context includes linked text and source", () => {
  const sBehavior = "The implementation preserves the record.";
  const aModel = {
    vaCode: [{ sPath: "src/record.js", sText: "implementation source" }],
    vaTestParsed: [],
    avaMarkerForId: new Map([[ "s-record1", [{ sText: sBehavior }]]]),
    aLines: { vaImplements: [{
      sPath: "src/record.js", sId: "s-record1",
      nSourceStartLine: 1, nSourceEndLine: 3
    }] }
  };
  const aContext = faReviewContext( aModel, {
    sReviewId: "link-1234567890abcdef",
    sKind: "implements", sTarget: "s-record1", sId: "s-record1",
    sReason: null, sPath: "src/record.js", nLine: 1,
    nSourceStartLine: 1, nSourceEndLine: 3
  }, false );

  expect( aContext ).toMatchObject({
    relationship: "implements",
    target: "s-record1",
    linked_text: sBehavior,
    source: "implementation source"
  });
});

// @proves s-t22npb
/* {#ut-su0vdv} */ test( "legacy tested-by context includes its file and every parsed test unit", () => {
  const sBehavior = "The region preserves its record.";
  const sOther = "A different behavior.";
  const aFirstCall = {
    sKind: "test", sUnitId: "ut-first1", nFirstLine: 4, nLastLine: 8,
    sName: "preserves the record", vaStmt: [{ sId: "s-owned1" }]
  };
  const aSecondCall = {
    sKind: "test", sUnitId: "ut-second", nFirstLine: 10, nLastLine: 14,
    sName: "rejects an invalid record", vaStmt: [{ sId: "s-owned2" }]
  };
  const aModel = {
    vaCode: [{ sPath: "src/record.js", sText: "function preserveRecord() {}" }],
    vaTestParsed: [{
      sPath: "test/record.test.js",
      sText: "parsed legacy test file source",
      vaCall: [ aFirstCall, aSecondCall ],
      vaLink: [
        { sReason: null, sId: "s-owned1" },
        { sReason: "stale link", sId: "s-stale1" }
      ]
    }],
    avaMarkerForId: new Map([
      [ "s-owned1", [{ sText: sBehavior }]],
      [ "s-owned2", [{ sText: sOther }]],
      [ "s-stale1", [{ sText: "A stale proof." }]]
    ]),
    aLines: { vaImplements: [
      { sPath: "src/record.js", sId: "s-owned1",
        nSourceStartLine: 1, nSourceEndLine: 5 },
      { sPath: "src/record.js", sId: "s-outside",
        nSourceStartLine: 8, nSourceEndLine: 12 }
    ] }
  };
  const aContext = faReviewContext( aModel, {
    sReviewId: "link-fedcba0987654321",
    sKind: "tested-by", sTarget: "test/record.test.js", sId: null,
    sReason: null, sPath: "src/record.js", nLine: 2,
    nSourceStartLine: 1, nSourceEndLine: 5,
    sTestUnitId: null, bLegacyTestFile: true
  }, false );

  expect( aContext ).toMatchObject({
    relationship: "tested-by",
    target: "test/record.test.js",
    test_file: "test/record.test.js",
    test_source: "parsed legacy test file source",
    implemented_statements: [{ sId: "s-owned1", sText: sBehavior }],
    test_units: [
      {
        target: "#ut-first1", first_line: 4, last_line: 8,
        name: "preserves the record",
        proves: [{ sId: "s-owned1", sText: sBehavior }]
      },
      {
        target: "#ut-second", first_line: 10, last_line: 14,
        name: "rejects an invalid record",
        proves: [{ sId: "s-owned2", sText: sOther }]
      }
    ],
    test_proves: [{ sId: "s-owned1", sText: sBehavior }]
  });
});
