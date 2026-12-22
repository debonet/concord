"use strict";

const { faRoots } = require( "../scripts/specification-roots.js" );

// @proves s-rq89wb
// @proves s-9ydh4c
// @proves s-je03s2
/* {#ut-p92khq} */ test( "reports malformed roots and inclusions with source location and reason", () => {
  const aValidMarker = {
    sPath: "specs/a.md", nLine: 2, sToken: "{#s-valid1}", sId: "s-valid1",
    sType: "s", sLabel: null, sList: null,
    vaInclusion: [], bPlaceholder: false, bMalformed: false
  };
  const aBadRootMarker = {
    sPath: "specs/a.md", nLine: 5, sToken: "{#s-bad01 <p-point1}",
    sId: "s-bad01", sType: "s", sList: "p-point1", vaInclusion: [],
    sLabel: null,
    bPlaceholder: false, bMalformed: false
  };
  const aMissingRootMarker = {
    sPath: "specs/a.md", nLine: 6, sToken: "{#s-bad02 <s-abs001}",
    sId: "s-bad02", sType: "s", sList: "s-abs001", vaInclusion: [],
    sLabel: null,
    bPlaceholder: false, bMalformed: false
  };
  const aDuplicateLabelOne = {
    sPath: "specs/a.md", nLine: 9, sToken: "{#s-?shared1}", sId: null,
    sList: null, vaInclusion: [],
    sType: "s", sLabel: "shared1", bPlaceholder: true, bMalformed: false
  };
  const aDuplicateLabelTwo = {
    sPath: "specs/a.md", nLine: 12, sToken: "{#s-?shared1}", sId: null,
    sList: null, vaInclusion: [],
    sType: "s", sLabel: "shared1", bPlaceholder: true, bMalformed: false
  };
  const aPointer = {
    sPath: "specs/a.md", nLine: 14, sToken: "{#p-point1}", sId: "p-point1",
    sType: "p", sList: null, vaInclusion: [],
    sLabel: null, bPlaceholder: false, bMalformed: false
  };
  const aDefinition = {
    sPath: "specs/a.md", nLine: 15, sToken: "{#d-def001}", sId: "d-def001",
    sType: "d", sList: null, vaInclusion: [],
    sLabel: null, bPlaceholder: false, bMalformed: false
  };
  const aCheck = {
    sPath: "specs/a.md", nLine: 16, sToken: "{#i-check01}", sId: "i-check01",
    sType: "i", sList: null, vaInclusion: [],
    sLabel: null, bPlaceholder: false, bMalformed: false
  };
  const aGuidance = {
    sPath: "specs/a.md", nLine: 17, sToken: "{#g-guide1}", sId: "g-guide1",
    sType: "g", sList: null, vaInclusion: [],
    sLabel: null, bPlaceholder: false, bMalformed: false
  };
  const aBadDefinitionRoot = {
    ...aBadRootMarker, nLine: 18, sToken: "{#s-bad03 <d-def001}",
    sId: "s-bad03", sList: "d-def001"
  };
  const aBadCheckRoot = {
    ...aBadRootMarker, nLine: 19, sToken: "{#s-bad04 <i-check01}",
    sId: "s-bad04", sList: "i-check01"
  };
  const aBadGuidanceRoot = {
    ...aBadRootMarker, nLine: 20, sToken: "{#s-bad05 <g-guide1}",
    sId: "s-bad05", sList: "g-guide1"
  };
  const aPointerWithRoots = {
    ...aPointer, nLine: 21, sToken: "{#p-pointer2 <s-valid1}",
    sId: "p-pointer2", sList: "s-valid1"
  };
  const aBadInclusion = {
    sPath: "specs/b.md", nLine: 7, sWritten: "{p-point1}",
    aRef: { sId: "p-point1", sStamp: null, sLabel: null, sType: "p" }
  };
  const aMissingInclusion = {
    sPath: "specs/b.md", nLine: 8, sWritten: "{s-abs002}",
    aRef: { sId: "s-abs002", sStamp: null, sLabel: null, sType: "s" }
  };
  aValidMarker.vaInclusion = [ aBadInclusion, aMissingInclusion ];
  const vaMarker = [
    aValidMarker, aBadRootMarker, aMissingRootMarker,
    aDuplicateLabelOne, aDuplicateLabelTwo, aPointer, aDefinition, aCheck,
    aGuidance, aBadDefinitionRoot, aBadCheckRoot, aBadGuidanceRoot,
    aPointerWithRoots
  ];
  const aModel = {
    vaMarker,
    avaMarkerForId: new Map( vaMarker.filter(( aMarker ) => aMarker.sId )
      .map(( aMarker ) => [ aMarker.sId, [ aMarker ] ])),
    avaMarkerForBody: new Map()
  };
  const vaReported = faRoots( aModel, new Set()).vaRootBad;

  expect( vaReported ).toEqual([
    {
      sPath: "specs/a.md", nLine: 5, sText: "{#s-bad01 <p-point1}",
      sReason: "names a line of type pointer (p)", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 6, sText: "{#s-bad02 <s-abs001}",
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
      sPath: "specs/a.md", nLine: 18, sText: "{#s-bad03 <d-def001}",
      sReason: "names a line of type definition (d)", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 19, sText: "{#s-bad04 <i-check01}",
      sReason: "not a root list", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 20, sText: "{#s-bad05 <g-guide1}",
      sReason: "names a line of type guidance (g)", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 21, sText: "{#p-pointer2 <s-valid1}",
      sReason: "root list on a line of type pointer (p)", bIdAbsent: false
    },
    {
      sPath: "specs/b.md", nLine: 7, sText: "{p-point1}",
      sReason: "names a line of type pointer (p)", bIdAbsent: false
    },
    {
      sPath: "specs/b.md", nLine: 8, sText: "{s-abs002}",
      sReason: "names an id marked nowhere", bIdAbsent: true
    }
  ]);
});

const { fvaLabelTwice } = require( "../scripts/specification-roots.js" );

// @spec modules/module-df1928771e9f36ba/specs/specification-roots.md
// @proves s-8kf2td
/* {#ut-or3e42} */ test( "reports every placeholder that duplicates a root label", () => {
  const aMarker = ( nLine ) => ({
    sPath: "specs/a.md", nLine, sToken: "{#s-?shared1}", sId: null,
    sType: "s", sLabel: "shared1", bPlaceholder: true, bMalformed: false
  });
  expect( fvaLabelTwice([ aMarker( 9 ), aMarker( 12 )])).toEqual([
    {
      sPath: "specs/a.md", nLine: 9, sText: "{#s-?shared1}",
      sReason: "label carried by two placeholders", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 12, sText: "{#s-?shared1}",
      sReason: "label carried by two placeholders", bIdAbsent: false
    }
  ]);
});
