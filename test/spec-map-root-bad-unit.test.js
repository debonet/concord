"use strict";

const { fvaRootBad } = require( "../scripts/spec-map-index.js" );

// @proves s-cn2j53
// @proves s-ickx1f
// @proves s-w8oal2
// @proves s-880seq
/* {#ut-p92khq} */ test( "reports malformed roots and inclusions with source location and reason", () => {
  const aValidMarker = {
    sPath: "specs/a.md", nLine: 2, sToken: "{#s-valid1}", sId: "s-valid1",
    sType: "s", sLabel: null, bPlaceholder: false, bMalformed: false
  };
  const aBadRootMarker = {
    sPath: "specs/a.md", nLine: 5, sToken: "{#s-bad001 <s-missing1}",
    sId: "s-bad001", sType: "s", sLabel: null,
    bPlaceholder: false, bMalformed: false
  };
  const aMissingRootMarker = {
    sPath: "specs/a.md", nLine: 6, sToken: "{#s-bad002 <s-absent1}",
    sId: "s-bad002", sType: "s", sLabel: null,
    bPlaceholder: false, bMalformed: false
  };
  const aDuplicateLabelOne = {
    sPath: "specs/a.md", nLine: 9, sToken: "{#s-?shared1}", sId: null,
    sType: "s", sLabel: "shared1", bPlaceholder: true, bMalformed: false
  };
  const aDuplicateLabelTwo = {
    sPath: "specs/a.md", nLine: 12, sToken: "{#s-?shared1}", sId: null,
    sType: "s", sLabel: "shared1", bPlaceholder: true, bMalformed: false
  };
  const aBadInclusion = {
    sPath: "specs/b.md", nLine: 7, sWritten: "{s-absent1}",
    sReason: "names an id marked nowhere", bIdAbsent: false
  };

  expect( fvaRootBad({
    vaList: [
      { aMarker: aValidMarker, sReason: null, bIdAbsent: false },
      {
        aMarker: aBadRootMarker, sReason: "names an id marked nowhere",
        bIdAbsent: false
      },
      {
        aMarker: aMissingRootMarker, sReason: "names an id marked nowhere",
        bIdAbsent: true
      }
    ],
    vaInclusion: [
      {
        sPath: "specs/a.md", nLine: 3, sWritten: "{s-present1}",
        sReason: null, bIdAbsent: false
      },
      aBadInclusion
    ]
  }, [ aValidMarker, aBadRootMarker, aDuplicateLabelOne, aDuplicateLabelTwo ])).toEqual([
    {
      sPath: "specs/a.md", nLine: 5, sText: "{#s-bad001 <s-missing1}",
      sReason: "names an id marked nowhere", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 6, sText: "{#s-bad002 <s-absent1}",
      sReason: "names an id marked nowhere", bIdAbsent: true
    },
    {
      sPath: "specs/a.md", nLine: 9, sText: "{#s-?shared1}",
      sReason: "label carried by two placeholders", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 12, sText: "{#s-?shared1}",
      sReason: "label carried by two placeholders", bIdAbsent: false
    },
    {
      sPath: "specs/b.md", nLine: 7, sText: "{s-absent1}",
      sReason: "names an id marked nowhere", bIdAbsent: false
    }
  ]);
});
