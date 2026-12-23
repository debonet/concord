"use strict";

const { fvaMarkerBad } = require( "../scripts/artifact-marker-validation.js" );

const faMarker = ( nLine, sId, aExtra = {} ) => ({
  sPath: "specs/a.md",
  nLine,
  sId,
  sToken: "{#marker-" + nLine + "}",
  bMalformed: false,
  sReasonMalformed: null,
  vsReasonAttr: [],
  ...aExtra
});

// @proves s-johg6m
// @proves s-gry2es
// @proves s-mijuu3
// @proves s-28u3dy
// @proves s-n10cb0
// @proves s-3ef917
// @proves s-2k6v9x
// @proves s-8p4n1c
// @proves s-4m6qz8
/* {#ut-8elbg6} */ test( "diagnostic aggregation reports malformed marker reasons and each duplicate location", () => {
  const aPartList = faMarker( 3, null, {
    bMalformed: true,
    sToken: "{#p-abcd01 parts=web,terminal}",
    sReasonMalformed: "part list on pointer"
  });
  const aBadAudience = faMarker( 4, "g-abcd02", {
    vsReasonAttr: [ "guidance marker has no audience" ]
  });
  const aBadType = faMarker( 5, null, {
    bMalformed: true,
    sToken: "{#x-abcd04}",
    sReasonMalformed: "malformed: no line type x"
  });
  const aPartAttribute = faMarker( 6, "s-abcd05", {
    vsReasonAttr: [
      "part list: --split-parts splits it into derived statements"
    ]
  });
  const aBadFlag = faMarker( 8, "p-abcd06", {
    vsReasonAttr: [ "not-yet-implemented flag on a line of type pointer (p)" ]
  });
  const aBadProbe = faMarker( 10, "g-abcd07", {
    vsReasonAttr: [ "probe flag on a line of type guidance (g)" ]
  });
  const aDuplicateOne = faMarker( 7, "s-abcd03");
  const aDuplicateTwo = faMarker( 9, "m-abcd03");
  const vaFound = fvaMarkerBad({
    vaMarker: [
      aPartList, aBadAudience, aBadType, aPartAttribute,
      aBadFlag, aBadProbe, aDuplicateOne, aDuplicateTwo
    ],
    aLines: { vaDefinition: [], vaCheck: [] },
    avaMarkerForBody: new Map([[ "abcd03", [ aDuplicateOne, aDuplicateTwo ] ]])
  });

  expect( vaFound ).toEqual([
    {
      sPath: "specs/a.md", nLine: 3,
      sText: "{#p-abcd01 parts=web,terminal}",
      sReason: "part list on pointer", sId: null
    },
    {
      sPath: "specs/a.md", nLine: 5,
      sText: "{#x-abcd04}",
      sReason: "malformed: no line type x", sId: null
    },
    {
      sPath: "specs/a.md", nLine: 4,
      sText: "{#marker-4}",
      sReason: "guidance marker has no audience", sId: null
    },
    {
      sPath: "specs/a.md", nLine: 6,
      sText: "{#marker-6}",
      sReason: "part list: --split-parts splits it into derived statements",
      sId: null
    },
    {
      sPath: "specs/a.md", nLine: 8,
      sText: "{#marker-8}",
      sReason: "not-yet-implemented flag on a line of type pointer (p)",
      sId: null
    },
    {
      sPath: "specs/a.md", nLine: 10,
      sText: "{#marker-10}",
      sReason: "probe flag on a line of type guidance (g)",
      sId: null
    },
    {
      sPath: "specs/a.md", nLine: 7, sText: "s-abcd03",
      sReason: "duplicate", sId: "s-abcd03"
    },
    {
      sPath: "specs/a.md", nLine: 9, sText: "m-abcd03",
      sReason: "duplicate", sId: "m-abcd03"
    }
  ]);
});
