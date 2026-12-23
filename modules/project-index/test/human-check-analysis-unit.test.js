"use strict";

const {
  faCheckForText,
  faCheckForMarker,
  fbRecordCurrent,
  fsStatusForRecord,
  faProblemForCheck,
  fvaProblemForChecks,
  fvaNoCodeForChecks
} = require( "../scripts/human-check-analysis.js" );

// @spec modules/concord-core/specs/human-check-analysis.md
// @proves s-nikri4
/* {#ut-hca001} */ test( "parses interactive check text", () => {
  expect( faCheckForText(
    "**Do:** click Save **Look for:** a confirmation"
  )).toEqual({
    sReason: null,
    sDo: "click Save",
    sLook: "a confirmation"
  });
  expect( faCheckForText(
    "**Look for:** result **Do:** action"
  )).toEqual({ sReason: "**Look for:** before **Do:**" });
});

// @proves s-nikri4
/* {#ut-hca006} */ test( "associates a check marker with its last record", () => {
  const aMarker = {
    sId: "i-abc123",
    sHash: "check-hash",
    sPath: "specs/example.md",
    sText: "**Do:** click Save **Look for:** a confirmation"
  };
  const aRecord = {
    sId: aMarker.sId,
    sHash: aMarker.sHash,
    sVerdict: "pass",
    asHashForTarget: { "src/save.js": "code-hash" }
  };
  const hasher = {
    aModel: { vaCodeRef: [{
      sKind: "checks",
      sId: aMarker.sId,
      sReason: null,
      sPath: "src/save.js"
    }] },
    fsHashForCheckTarget: () => "code-hash"
  };

  expect( faCheckForMarker( aMarker, [ aRecord ], hasher )).toMatchObject({
    sDo: "click Save",
    sLook: "a confirmation",
    aRecordLast: aRecord,
    sStatus: "passed"
  });
});

// @proves s-hgd9uo
// @proves s-bnd034
/* {#ut-7n0tlw} */ test( "record freshness compares unique current targets", () => {
  const aMarker = { sId: "i-abc123", sHash: "marker-hash" };
  const hasher = {
    aModel: { vaCodeRef: [
      { sKind: "checks", sId: "i-abc123", sReason: null,
        sPath: "src/save.js" },
      { sKind: "checks", sId: "i-abc123", sReason: null,
        sPath: "src/save.js" }
    ] },
    fsHashForCheckTarget: () => "code-hash"
  };
  const aRecord = {
    sHash: "marker-hash",
    asHashForTarget: { "src/save.js": "code-hash" }
  };

  expect( fbRecordCurrent( aRecord, aMarker, hasher )).toBe( true );
  expect( fbRecordCurrent({
    ...aRecord, asHashForTarget: { "src/save.js": "older-hash" }
  }, aMarker, hasher )).toBe( false );
  expect( fbRecordCurrent({ ...aRecord, sHash: "older-marker" }, aMarker,
    hasher )).toBe( false );
  expect( fbRecordCurrent({
    ...aRecord, asHashForTarget: { "src/other.js": "code-hash" }
  }, aMarker, hasher )).toBe( false );
});

// @proves s-06uxdq
/* {#ut-hca003} */ test(
  "reports a failed check as an open problem", () => {
    const aCheck = {
      sId: "i-failed",
      vaRecord: [{ sVerdict: "fail", sNote: "" }]
    };

    expect( faProblemForCheck( aCheck )).toMatchObject({
      aRecord: aCheck.vaRecord[ 0 ]
    });
  }
);

// @proves s-06uxdq
/* {#ut-hca007} */ test(
  "collects noted verdict problems and leaves reopened checks closed", () => {
    const aNotedPass = {
      sId: "i-noted",
      vaRecord: [{ sVerdict: "pass", sNote: "recheck" }]
    };
    const aReset = {
      sId: "i-reset",
      vaRecord: [{ sVerdict: "fail" }, { sVerdict: "reset" }]
    };
    const aReopened = {
      sId: "i-reopened",
      vaRecord: [{ sVerdict: "fail" }, { sVerdict: "reopen" }]
    };

    expect( fvaProblemForChecks([
      aNotedPass, aReset, aReopened
    ])).toHaveLength( 2 );
    expect( faProblemForCheck( aReopened )).toBeNull();
  }
);

// @proves s-va4f7i
/* {#ut-hca004} */ test(
  "finds checks without a matching implementation reference", () => {
    const aCheck = ( sId ) => ({ aMarker: { sId } });

    expect( fvaNoCodeForChecks(
      [ aCheck( "i-a" ), aCheck( "i-b" ) ],
      [{ sId: "i-a" }]
    )).toEqual([ aCheck( "i-b" ) ]);
  }
);

// @proves s-tzh195
/* {#ut-hca005} */ test(
  "analysis helpers leave check records and references unchanged", () => {
    const vaCheck = [{
      aMarker: { sId: "i-a" },
      vaRecord: [{ sVerdict: "pass", sNote: "" }]
    }];
    const vaReference = [{ sId: "i-a" }];
    const vaCheckBefore = structuredClone( vaCheck );
    const vaReferenceBefore = structuredClone( vaReference );

    fvaNoCodeForChecks( vaCheck, vaReference );
    fvaProblemForChecks( vaCheck );

    expect( vaCheck ).toEqual( vaCheckBefore );
    expect( vaReference ).toEqual( vaReferenceBefore );
  }
);
