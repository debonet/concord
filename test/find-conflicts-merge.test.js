"use strict";

const {
  faMergeCandidates, fnCompareRecord
} = require( "../scripts/find-conflicts-workflow.js" );
const { faRecordFromPair } = require( "../scripts/find-conflicts-report.js" );
const { fnComparePair } = require( "../scripts/find-conflicts-scoring.js" );

const faPair = ( sName, nScore, sFirstPath, nFirstLine ) => ({
  aFirst: {
    sType: "s",
    sId: `s-${sName}-first`,
    sPath: sFirstPath || `specs/${sName}.md`,
    nLine: nFirstLine || 1,
    sText: `First claim ${sName}`
  },
  aSecond: {
    sType: "s",
    sId: `s-${sName}-second`,
    sPath: `specs/${sName}-second.md`,
    nLine: 2,
    sText: `Second claim ${sName}`
  },
  nScore,
  asSharedTerms: [ "claim", sName ],
  asAnchor: [ "code:src/service.js" ]
});

// @proves s-37a70o
/* {#ut-4l9pcr} */ test( "new conflict records start with status new", () => {
  expect( faRecordFromPair( faPair( "new-status", 0.4 )).status ).toBe( "new" );
});

// @proves s-axobha
/* {#ut-gqn1xc} */ test( "candidate pairs sort by score and both claim locations", () => {
  const faClaim = ( sPath, nLine, sId ) => ({ sPath, nLine, sId });
  const faRankedPair = ( sName, nScore, aFirst, aSecond ) => ({
    sName, nScore, aFirst, aSecond
  });
  const aFirst = faClaim( "specs/b.md", 1, "s-a" );
  const vaPair = [
    faRankedPair( "lower-score", 0.5,
      faClaim( "specs/a.md", 1, "s-a" ), faClaim( "specs/a.md", 1, "s-a" )),
    faRankedPair( "first-path", 0.9,
      faClaim( "specs/z.md", 1, "s-a" ), faClaim( "specs/a.md", 1, "s-a" )),
    faRankedPair( "first-line", 0.9,
      faClaim( "specs/b.md", 2, "s-a" ), faClaim( "specs/a.md", 1, "s-a" )),
    faRankedPair( "first-id", 0.9,
      faClaim( "specs/b.md", 1, "s-z" ), faClaim( "specs/a.md", 1, "s-a" )),
    faRankedPair( "second-path", 0.9, aFirst, faClaim( "specs/b.md", 1, "s-a" )),
    faRankedPair( "second-line", 0.9, aFirst, faClaim( "specs/a.md", 2, "s-z" )),
    faRankedPair( "second-id", 0.9, aFirst, faClaim( "specs/a.md", 1, "s-z" )),
    faRankedPair( "second-first", 0.9, aFirst, faClaim( "specs/a.md", 1, "s-a" ))
  ];

  expect( vaPair.slice().sort( fnComparePair ).map(( aPair ) => aPair.sName )).toEqual([
    "second-first", "second-id", "second-line", "second-path",
    "first-id", "first-line", "first-path", "lower-score"
  ]);
});


// @proves s-axobha
/* {#ut-if25mo} */ test( "stored conflict comparator orders score and claim locations", () => {
  const faRecord = ( nScore, sPath, nLine, sId ) => ({
    score: nScore,
    first: { path: sPath, line: nLine, statement_id: sId },
    second: { path: "specs/second.md", line: 2, statement_id: "s-second" }
  });
  const vaRecord = [
    faRecord( 0.3, "specs/a.md", 1, "s-a" ),
    faRecord( 0.9, "specs/z.md", 1, "s-z" ),
    faRecord( 0.9, "specs/a.md", 2, "s-a2" ),
    faRecord( 0.9, "specs/a.md", 1, "s-a" )
  ];

  expect( vaRecord.slice().sort( fnCompareRecord )).toEqual([
    vaRecord[ 3 ], vaRecord[ 2 ], vaRecord[ 1 ], vaRecord[ 0 ]
  ]);
});

// @proves s-cqecec
// @proves s-g6nlhg
// @proves s-o7y7jj
// @proves s-uhjodk
// @proves s-nok4q3
// @proves s-s1tiy9
// @proves s-37a70o
// @proves s-jorvck
// @proves s-o3lq0h
// @proves s-axobha
/* {#ut-tvj56y} */ test( "candidate merge refreshes details while preserving status and history", () => {
  const aSeed = faMergeCandidates({ version: 1, conflicts: [] }, [
    faPair( "active", 0.2 ), faPair( "stale", 0.1 ),
    faPair( "incorrect", 0.1 ), faPair( "resolved", 0.1 )
  ]).aUpdated;
  const aRecord = ( sName ) => aSeed.conflicts.find(( aItem ) => (
    aItem.first.statement_id === `s-${sName}-first`
  ));
  aRecord( "active" ).status = "open";
  aRecord( "active" ).last_reviewed_at = "2026-12-09T10:00:00.000Z";
  aRecord( "incorrect" ).status = "incorrect";
  aRecord( "resolved" ).status = "resolved";

  const aRefreshed = faMergeCandidates( aSeed, [
    faPair( "active", 0.9, "specs/updated.md", 7 ),
    faPair( "new", 0.5 ),
    faPair( "tie-z", 0.4, "specs/z.md" ),
    faPair( "tie-a-line", 0.4, "specs/a.md", 2 ),
    faPair( "tie-a", 0.4, "specs/a.md", 1 )
  ]);
  const aActive = aRefreshed.aUpdated.conflicts.find(( aItem ) => (
    aItem.first.statement_id === "s-active-first"
  ));
  expect( aActive ).toMatchObject({
    status: "open",
    score: 0.9,
    last_reviewed_at: "2026-12-09T10:00:00.000Z",
    first: { path: "specs/updated.md", line: 7 }
  });
  expect( aRefreshed.aUpdated.conflicts.map(( aItem ) => aItem.status )).toEqual(
    expect.arrayContaining([ "new", "open", "incorrect", "resolved" ])
  );
  expect( aRefreshed.aUpdated.conflicts.find(( aItem ) => (
    aItem.first.statement_id === "s-stale-first"
  ))).toMatchObject({ status: "new" });
  expect( aRefreshed.vaReport.map(( aItem ) => aItem.first.statement_id )).toEqual([
    "s-active-first", "s-new-first", "s-tie-a-first",
    "s-tie-a-line-first", "s-tie-z-first"
  ]);

  const aHistory = faMergeCandidates({ version: 1, conflicts: [
    ...aSeed.conflicts.filter(( aItem ) => aItem.first.statement_id === "s-stale-first" )
  ]}, Array.from({ length: 1001 }, ( _, n ) => faPair(
    `rank-${n}`, 1 - n / 2000
  )));
  expect( aHistory.nDetected ).toBe( 1000 );
  expect( aHistory.vaReport ).toHaveLength( 1000 );
  expect( aHistory.vaReport[ 0 ].first.statement_id ).toBe( "s-rank-0-first" );
  expect( aHistory.vaReport.some(( aItem ) => (
    aItem.first.statement_id === "s-rank-1000-first"
  ))).toBe( false );
  expect( aHistory.aUpdated.conflicts.some(( aItem ) => (
    aItem.first.statement_id === "s-stale-first"
  ))).toBe( true );
});
