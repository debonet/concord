"use strict";

const { faLinkResolved, fvaStmtUnique } = require( "../scripts/spec-map-index.js" );

// @proves s-jcgn2k
// @proves s-nw4u9n
// @proves s-c9xoyo
// @proves s-1d32a9
// @proves s-2e7f59
// @proves s-7a11b1
// @proves s-efa04a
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

// @proves s-jcgn2k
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

// @proves s-jcgn2k
/* {#ut-ay7uva} */ test( "deduplicates statement ids while retaining first-seen order", () => {
  const aFirst = { sId: "s-first", value: 1 };
  const aSecond = { sId: "s-second", value: 2 };
  const aDuplicate = { sId: "s-first", value: 3 };

  expect( fvaStmtUnique([ aFirst, aSecond, aDuplicate ]))
    .toEqual([ aDuplicate, aSecond ]);
});
