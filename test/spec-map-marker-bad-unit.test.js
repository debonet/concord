"use strict";

const { fvaMarkerBad } = require( "../scripts/spec-map-index.js" );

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

// @proves s-4qpk97
// @proves s-7llevg
// @proves s-johg6m
// @proves s-mijuu3
// @proves s-n10cb0
/* {#ut-8elbg6} */ test( "diagnostic aggregation reports malformed marker reasons and each duplicate location", () => {
  const aPartList = faMarker( 3, null, {
    bMalformed: true,
    sToken: "{#p-abcd01 parts=web,terminal}",
    sReasonMalformed: "part list on pointer"
  });
  const aBadAudience = faMarker( 4, "g-abcd02", {
    vsReasonAttr: [ "guidance marker has no audience" ]
  });
  const aDuplicateOne = faMarker( 7, "s-abcd03");
  const aDuplicateTwo = faMarker( 9, "m-abcd03");
  const vaFound = fvaMarkerBad({
    vaMarker: [ aPartList, aBadAudience, aDuplicateOne, aDuplicateTwo ],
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
      sPath: "specs/a.md", nLine: 4,
      sText: "{#marker-4}",
      sReason: "guidance marker has no audience", sId: null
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
