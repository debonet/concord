"use strict";

const { Proposer } = require( "../scripts/link-propose-evidence.js" );

// @proves s-kbxici
/* {#ut-hg8x2v} */ test( "link-propose evidence — adds the recorded stale hash to its source candidate", () => {
  const oProposer = Object.create( Proposer.prototype );
  oProposer.avaStaleForId = new Map([[ "s-target", [
    {
      sPath: "src/stale.js",
      sStamp: "badcafe"
    }
  ] ]]);
  const aCandidate = { sPath: "src/stale.js", sStale: null };
  const asCandidatePath = [];

  oProposer.fAddStale(( sPath ) => {
    asCandidatePath.push( sPath );
    return aCandidate;
  }, { sId: "s-target" });

  expect( asCandidatePath ).toEqual([ "src/stale.js" ]);
  expect( aCandidate.sStale ).toBe( "badcafe" );
});
