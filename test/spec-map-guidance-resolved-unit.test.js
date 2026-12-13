"use strict";

const { faFollowsResolved } = require( "../scripts/spec-map-index.js" );

// @proves s-b05h80
// @proves s-ewt3rr
// @proves s-dohidn
/* {#ut-u9enhk} */ test( "resolves one guidance line, detects stale hashes, and rejects invalid targets", () => {
  const aGuide = {
    sId: "g-guide1", sType: "g", sPath: "guidance/guide.md", sHash: "current"
  };
  const fModel = ( vaLine ) => ({
    avaMarkerForId: new Map( vaLine.length === 0
      ? [] : [[ "g-guide1", vaLine ]]),
    avaMarkerForBody: new Map( vaLine.length === 0
      ? [] : [[ "guide1", [ vaLine[ 0 ] ] ]])
  });
  const fReference = ( sId = "g-guide1", sHash = "current", bWell = true ) => ({
    sId, sHash, bWell, sText: "@follows " + sId + "@" + sHash
  });

  expect( faFollowsResolved( fModel([ aGuide ]), fReference() )).toMatchObject({
    sReason: null, aLine: aGuide, sPathNamed: "guidance/guide.md",
    bStale: false, bIdAbsent: false
  });
  expect( faFollowsResolved(
    fModel([ aGuide ]), fReference( "g-guide1", "older" )
  )).toMatchObject({ sReason: null, aLine: aGuide, bStale: true });
  expect( faFollowsResolved( fModel([]), fReference() )).toMatchObject({
    sReason: "no such guidance", aLine: null, bIdAbsent: true
  });
  expect( faFollowsResolved( fModel([ aGuide, aGuide ]), fReference() ))
    .toMatchObject({ sReason: "duplicate id", aLine: null });
  expect( faFollowsResolved( fModel([
    { ...aGuide, sType: "s" }
  ]), fReference() )).toMatchObject({
    sReason: "names a line of type statement (s)", aLine: null
  });
  expect( faFollowsResolved( fModel([ aGuide ]), fReference(
    "g-guide1", "current", false
  ))).toMatchObject({ sReason: "malformed", aLine: null });
});
