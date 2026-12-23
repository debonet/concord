"use strict";

const { Proposer } = require( "../scripts/link-propose-evidence.js" );

const faCandidate = ( aOverride = {}) => ({
  sPath: "src/candidate.js",
  acKind: { executes: 0, loads: 0, reaches: 0, mentions: 0 },
  acSpread: { executes: 0, loads: 0, reaches: 0, mentions: 0 },
  avsTerm: { defines: [], names: [] },
  cSibling: 0,
  ...aOverride
});

const frRaw = ( aCandidate, cStatements = 0 ) => {
  const proposer = Object.create( Proposer.prototype );
  proposer.fcStmtForPath = () => cStatements;
  proposer.frTermWeight = () => 1;
  return proposer.frRaw( aCandidate );
};

// @proves s-2f5c83
// @proves s-9ttbgh
// @proves s-kuxzw7
// @proves s-wn8kvy
// @proves s-3iaiek
/* {#ut-c7b6bj} */ test( "raw candidate scoring rewards additional and specific evidence", () => {
  const aBase = faCandidate({
    acKind: { executes: 0, loads: 1, reaches: 0, mentions: 0 },
    acSpread: { executes: 0, loads: 1, reaches: 0, mentions: 0 }
  });
  const aMoreEvidence = faCandidate({
    acKind: { executes: 0, loads: 1, reaches: 0, mentions: 1 },
    acSpread: { executes: 0, loads: 1, reaches: 0, mentions: 1 }
  });
  expect( frRaw( aMoreEvidence )).toBeGreaterThanOrEqual( frRaw( aBase ));

  const aSpecific = faCandidate({
    acKind: { executes: 0, loads: 1, reaches: 0, mentions: 0 },
    acSpread: { executes: 0, loads: 1, reaches: 0, mentions: 0 }
  });
  const aBroad = faCandidate({
    acKind: { executes: 0, loads: 1, reaches: 0, mentions: 0 },
    acSpread: { executes: 0, loads: 4, reaches: 0, mentions: 0 }
  });
  expect( frRaw( aSpecific )).toBeGreaterThan( frRaw( aBroad ));

  const aLoad = faCandidate({
    acKind: { executes: 0, loads: 1, reaches: 0, mentions: 0 },
    acSpread: { executes: 0, loads: 1, reaches: 0, mentions: 0 }
  });
  const aReach = faCandidate({
    acKind: { executes: 0, loads: 0, reaches: 1, mentions: 0 },
    acSpread: { executes: 0, loads: 0, reaches: 1, mentions: 0 }
  });
  expect( frRaw( aLoad )).toBeGreaterThan( frRaw( aReach ));

  expect( frRaw( aBase, 1 )).toBeGreaterThan( frRaw( aBase, 8 ));

  const aDefines = faCandidate({
    avsTerm: { defines: [ "fzCount" ], names: [] }
  });
  const aNames = faCandidate({
    avsTerm: { defines: [], names: [ "fzCount" ] }
  });
  expect( frRaw( aDefines )).toBeGreaterThan( frRaw( aNames ));
});

// @proves s-qhnsu3
/* {#ut-zs4b2t} */ test( "candidate scores stay between zero and one", () => {
  const proposer = Object.create( Proposer.prototype );
  proposer.frRaw = ( aCandidate ) => aCandidate.rRaw;
  const vaCandidate = [
    { sStale: null, rRaw: 0 },
    { sStale: null, rRaw: 0.5 },
    { sStale: null, rRaw: 100 },
    { sStale: "old", rRaw: -100 }
  ];

  const vrScore = vaCandidate.map(( aCandidate ) => proposer.frScore( aCandidate ));

  vrScore.forEach(( rScore ) => {
    expect( rScore ).toBeGreaterThanOrEqual( 0 );
    expect( rScore ).toBeLessThanOrEqual( 1 );
  });
  expect( vrScore[ 0 ]).toBe( 0 );
  expect( vrScore[ 1 ]).toBeGreaterThan( vrScore[ 0 ]);
  expect( vrScore[ 2 ]).toBeGreaterThan( vrScore[ 1 ]);
  expect( vrScore[ 3 ]).toBe( 1 );
});
