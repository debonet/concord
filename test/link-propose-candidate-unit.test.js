"use strict";

const { Proposer } = require( "../scripts/link-propose-evidence.js" );

// @proves s-g1tzs3
// @proves s-fbr7pr
/* {#ut-1gi0uj} */ test(
  "fvaCandidate keeps only evidenced implementation paths without spaces",
  () => {
    const proposer = Object.create( Proposer.prototype );
    proposer.evidence = {
      asPathImpl: new Set([
        "src/has-evidence.js", "src/no-evidence.js", "src/my count.js"
      ])
    };
    proposer.fvaCallProving = () => [];
    proposer.fAddCalls = ( faCandidate ) => {
      faCandidate( "src/has-evidence.js" ).acKind.executes++;
      faCandidate( "src/my count.js" ).acKind.executes++;
      faCandidate( "test/helper.js" ).acKind.executes++;
    };
    proposer.fAddTests = () => {};
    proposer.fvsPathTest = () => [];
    proposer.fAddTerms = () => {};
    proposer.fAddSiblings = () => {};
    proposer.fAddStale = () => {};
    proposer.frScore = () => 0.5;

    const vaCandidate = proposer.fvaCandidate({ sId: "s-example" }, false );

    expect( vaCandidate.map(( aCandidate ) => aCandidate.sPath )).toEqual([
      "src/has-evidence.js"
    ]);
  }
);

// @proves s-8f0ac6
/* {#ut-k9jx3s} */ test( "fvaCandidate only returns implementation files", () => {
  const proposer = Object.create( Proposer.prototype );
  proposer.evidence = { asPathImpl: new Set([ "src/implemented.js" ]) };
  proposer.fvaCallProving = () => [];
  proposer.fAddCalls = ( faCandidate ) => {
    faCandidate( "src/implemented.js" ).acKind.executes++;
  };
  proposer.fAddTests = () => {};
  proposer.fvsPathTest = () => [];
  proposer.fAddTerms = () => {};
  proposer.fAddSiblings = () => {};
  proposer.fAddStale = () => {};
  proposer.frScore = () => 0.5;

  expect( proposer.fvaCandidate({ sId: "s-example" }, false )
    .map(( aCandidate ) => aCandidate.sPath )).toEqual([ "src/implemented.js" ]);
});
