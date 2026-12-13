"use strict";

const { fvaReplaceForInclusions } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map.md
// @proves s-jhjrqa
// @proves s-53ztk4
// @proves s-dglucu
/* {#ut-4khke3} */ test( "creates exact replacements only for resolved labels in the selected spec", () => {
  const aTarget = { sHash: "1234567" };
  const aOtherTarget = { sHash: "7654321" };
  const vaInclusion = [
    {
      sPath: "specs/a.md", sReason: null, aRef: { sLabel: "root" },
      aTarget, sWritten: "{s-?root}", nOffset: 4
    },
    {
      sPath: "specs/b.md", sReason: null, aRef: { sLabel: "root" },
      aTarget, sWritten: "{s-?root}", nOffset: 8
    },
    {
      sPath: "specs/a.md", sReason: "no such target",
      aRef: { sLabel: "missing" }, aTarget: null,
      sWritten: "{s-?missing}", nOffset: 12
    },
    {
      sPath: "specs/a.md", sReason: null, aRef: { sLabel: null },
      aTarget: aOtherTarget, sWritten: "{s-current}", nOffset: 16
    },
    {
      sPath: "specs/a.md", sReason: null, aRef: { sLabel: "not-assigned" },
      aTarget: aOtherTarget, sWritten: "{s-?not-assigned}", nOffset: 20
    }
  ];

  expect( fvaReplaceForInclusions(
    vaInclusion, "specs/a.md", new Map([[ aTarget, "s-assigned" ]])
  )).toEqual([
    { nOffset: 4, nLength: "{s-?root}".length, sText: "{s-assigned}" }
  ]);
});
