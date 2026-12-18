"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);
const { faLinkResolved, faTestLinked } = faCreateTestProofResolution({
  faParseTest: () => null
});

// @proves s-9up8ca
// @proves s-nw4u9n
// @proves s-c9xoyo
// @proves s-1d32a9
// @proves s-2e7f59
// @proves s-7a11b1
// @proves s-efa04a
// @proves s-b8m4q1
// @proves s-yltboo
/* {#ut-e3fvkv} */ test( "resolves one statement reference and reports its stale hash", () => {
  const aStmt = { sId: "s-example", sHash: "current", sType: "s" };
  const aIndex = {
    avaMarkerForId: new Map([[ aStmt.sId, [ aStmt ] ]]),
    avaMarkerForBody: new Map()
  };
  const aLink = {
    bWell: true, bGuard: false, sPart: null,
    sId: aStmt.sId, sHash: "old"
  };

  expect( faLinkResolved( aLink, "test/example.test.js", aIndex )).toMatchObject({
    sPath: "test/example.test.js",
    sReason: null,
    aStmtNamed: aStmt,
    aStmt,
    bStale: true,
    bIdAbsent: false
  });
  expect( faLinkResolved({ ...aLink, sHash: "current" }, "test/example.test.js", aIndex ))
    .toMatchObject({ sReason: null, bStale: false, bIdAbsent: false });
  expect( faLinkResolved(
    { ...aLink, bGuard: true }, "test/example.test.js", aIndex
  )).toMatchObject({ sReason: null, bGuard: true, bStale: true });

  const aReplacement = {
    sId: "s-replce", sHash: "current", sType: "s", sTextRaw: "Same obligation"
  };
  const aIndexWithReplacement = {
    avaMarkerForId: new Map([[ aReplacement.sId, [ aReplacement ] ]]),
    avaMarkerForBody: new Map()
  };
  expect( faLinkResolved({ ...aLink, sId: "s-deleted" }, "test/example.test.js",
    aIndexWithReplacement )).toMatchObject({
    sReason: "no such statement", bIdAbsent: true
  });
});

// @proves s-9up8ca
// @proves s-iml1z7
/* {#ut-cba62s} */ test( "distinguishes absent, duplicate, and malformed statement references", () => {
  const aStmt = { sId: "s-example", sHash: "current", sType: "s" };
  const aBase = {
    avaMarkerForId: new Map([[ aStmt.sId, [ aStmt ] ]]),
    avaMarkerForBody: new Map()
  };
  const aLink = {
    bWell: true, bGuard: false, sPart: null,
    sId: aStmt.sId, sHash: "current"
  };

  expect( faLinkResolved({ ...aLink, sId: "s-missing" }, "test/example.test.js", aBase ))
    .toMatchObject({ sReason: "no such statement", bIdAbsent: true });
  expect( faLinkResolved(
    aLink,
    "test/example.test.js",
    { ...aBase, avaMarkerForId: new Map([[ aStmt.sId, [ aStmt, aStmt ] ]]) }
  )).toMatchObject({ sReason: "duplicate id", bIdAbsent: false });
  expect( faLinkResolved(
    { ...aLink, bWell: false }, "test/example.test.js", aBase
  )).toMatchObject({ sReason: "malformed", aStmt: null });
});

// @proves s-9d2h6w
/* {#ut-y61itz} */ test( "guard references use test-link retyping rules", () => {
  const aDefinition = {
    sId: "d-example", sHash: "current", sType: "d"
  };
  const aTest = {
    sPath: "test/example.test.js",
    sText: "",
    vaLink: [],
    vaGuard: [{
      bWell: true, bGuard: true, sPart: null,
      sId: aDefinition.sId, sHash: "", nRegionStart: 0, nRegionEnd: 0
    }],
    vaImplements: [],
    vaCall: [],
    vaTestIdentity: [],
    vaOwner: []
  };
  const aIndex = {
    avaMarkerForId: new Map([[ aDefinition.sId, [ aDefinition ] ]]),
    avaMarkerForBody: new Map()
  };

  const aLinked = faTestLinked( aTest, aIndex );

  expect( aLinked.vaGuard[ 0 ]).toMatchObject({
    sReason: "names a line of type definition (d), which no test proves",
    aStmt: null, bGuard: true, bIdAbsent: false
  });
});

// @proves s-v7r4p2
// @proves s-j5c9x3
/* {#ut-ay7uva} */ test( "deduplicates statement ids while retaining first-seen order", () => {
  const aFirst = {
    sId: "s-first", sType: "s", sHash: "current", sPath: "specs/a.md",
    value: 1
  };
  const aSecond = {
    sId: "s-second", sType: "s", sHash: "current", sPath: "specs/a.md",
    value: 2
  };
  const aTest = faTestLinked({
    sPath: "test/unique.test.js",
    sText: "test(\"works\");\n",
    vaLink: [
      { bWell: true, bGuard: false, sPart: null, sId: aFirst.sId, sHash: "", nRegionStart: 0, nRegionEnd: 100 },
      { bWell: true, bGuard: false, sPart: null, sId: aSecond.sId, sHash: "", nRegionStart: 0, nRegionEnd: 100 },
      { bWell: true, bGuard: false, sPart: null, sId: aFirst.sId, sHash: "", nRegionStart: 0, nRegionEnd: 100 }
    ],
    vaGuard: [],
    vaImplements: [],
    vaCall: [{ sKind: "test", sName: "works", nStart: 0, nEnd: 14, nLine: 0 }],
    vaTestIdentity: [], vaOwner: []
  }, {
    avaMarkerForId: new Map([
      [ aFirst.sId, [ aFirst ] ], [ aSecond.sId, [ aSecond ] ]
    ]),
    avaMarkerForBody: new Map()
  });

  expect( aTest.vaLink ).toHaveLength( 3 );
  expect( aTest.vaCall[ 0 ].vaStmt ).toEqual([ aFirst, aSecond ]);
});
