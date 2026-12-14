"use strict";

const {
  fsLineForFollows, fsLineForSide, aListFollowsBad
} = require( "../scripts/diagnostic-report-composition.js" )
  .faReportComposition();

// @proves s-bmkxya
/* {#ut-r7ervr} */ test( "formats unresolved and stale guidance references with their reason and hashes", () => {
  expect( fsLineForFollows({
    sPath: "src/a.js", nLine: 12, sId: "g-missing",
    sReason: "no such guidance", sHash: "recorded", aLine: null
  })).toBe( "src/a.js:12  g-missing  (no such guidance)" );

  expect( fsLineForFollows({
    sPath: "test/a.test.js", nLine: 23, sId: "g-current",
    sReason: null, sHash: "oldhash", aLine: { sHash: "newhash" }
  })).toBe(
    "test/a.test.js:23  g-current  stale  recorded oldhash  current newhash"
  );
});

// @proves s-bmkxya
/* {#ut-6ljabi} */ test( "registers malformed and stale guidance references as list 26", () => {
  expect( aListFollowsBad.nList ).toBe( 26 );
  expect( aListFollowsBad.sKey ).toBe( "vaFollowsBad" );
  expect( aListFollowsBad.fsLine({
    sPath: "src/missing.js", nLine: 4, sId: "g-missing",
    sReason: "no such guidance", sHash: "old", aLine: null
  })).toBe( "src/missing.js:4  g-missing  (no such guidance)" );
});

// @proves s-8qhv2d
/* {#ut-2jk30n} */ test( "formats unread sidecars with their path and state", () => {
  expect( fsLineForSide({
    sPath: "src/missing.json.concord", sState: "absent"
  })).toBe( "src/missing.json.concord  (absent)" );
  expect( fsLineForSide({
    sPath: "src/commentable.js.concord", sState: "commentable"
  })).toBe( "src/commentable.js.concord  (commentable)" );
});
