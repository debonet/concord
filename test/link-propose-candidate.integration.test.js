"use strict";

const { Proposer } = require( "../scripts/link-propose-evidence.js" );

// @proves s-hndu7a
// @proves s-g1tzs3
// @proves s-qzz9rq
// @proves s-qhnsu3
// @proves s-qzbfo6
// @proves s-fbr7pr
/* {#it-bbcj5i} */ test( "fvaCandidate filters paths, ranks stale first, sorts scores, and is deterministic", () => {
  const proposer = Object.create( Proposer.prototype );
  proposer.evidence = {
    asPathImpl: new Set([
      "src/old.js", "src/a.js", "src/z.js", "src/my count.js",
      "src/no-evidence.js"
    ])
  };
  proposer.fvaCallProving = () => [];
  proposer.fAddCalls = ( faCandidate ) => {
    faCandidate( "src/old.js" );
    faCandidate( "src/a.js" ).acKind.executes = 2;
    faCandidate( "src/z.js" ).acKind.executes = 1;
    faCandidate( "src/my count.js" ).acKind.executes = 5;
    faCandidate( "test/helper.js" ).acKind.executes = 4;
  };
  proposer.fAddTests = () => {};
  proposer.fvsPathTest = () => [];
  proposer.fAddTerms = () => {};
  proposer.fAddSiblings = () => {};
  proposer.fAddStale = ( faCandidate ) => {
    faCandidate( "src/old.js" ).sStale = "deadbeef";
  };
  proposer.frRaw = ( aCandidate ) => aCandidate.acKind.executes;

  const vaFirst = proposer.fvaCandidate({ sId: "s-example" }, false );
  const vaSecond = proposer.fvaCandidate({ sId: "s-example" }, false );

  expect( vaFirst.map(( aCandidate ) => aCandidate.sPath )).toEqual([
    "src/old.js", "src/a.js", "src/z.js"
  ]);
  expect( vaFirst[ 0 ].sStale ).toBe( "deadbeef" );
  expect( vaFirst.map(( aCandidate ) => aCandidate.rScore )).toEqual([
    1, 1 - Math.exp( -2 ), 1 - Math.exp( -1 )
  ]);
  vaFirst.forEach(( aCandidate ) => {
    expect( aCandidate.rScore ).toBeGreaterThanOrEqual( 0 );
    expect( aCandidate.rScore ).toBeLessThanOrEqual( 1 );
  });
  expect( vaSecond ).toEqual( vaFirst );
});
