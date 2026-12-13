"use strict";

const { faMergeCandidates } = require( "../scripts/find-conflicts-workflow.js" );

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

// @proves s-axobha
/* {#it-qz2wzd} */ test( "stored candidates sort by score and both claim locations", () => {
  const faClaim = ( sPath, nLine, sId ) => ({
    sType: "s", sId, sPath, nLine, sText: `Claim ${sId}`
  });
  const faRecordPair = (
    nScore, sFirstPath, nFirstLine, sFirstId,
    sSecondPath, nSecondLine, sSecondId
  ) => ({
    aFirst: faClaim( sFirstPath, nFirstLine, sFirstId ),
    aSecond: faClaim( sSecondPath, nSecondLine, sSecondId ),
    nScore, asSharedTerms: [ "shared" ], asAnchor: [ "code:src/shared.js" ]
  });
  const vaPair = [
    faRecordPair( 0.5, "specs/a.md", 1, "s-a", "specs/b.md", 2, "s-second-d" ),
    faRecordPair( 0.5, "specs/b.md", 1, "s-b", "specs/a.md", 1, "s-second-e" ),
    faRecordPair( 0.4, "specs/0.md", 1, "s-low", "specs/0.md", 1, "s-low-second" ),
    faRecordPair( 0.5, "specs/a.md", 1, "s-a", "specs/a.md", 1, "s-second-a" ),
    faRecordPair( 0.5, "specs/a.md", 2, "s-a-line-2", "specs/a.md", 1, "s-second-f" ),
    faRecordPair( 0.5, "specs/a.md", 1, "s-a", "specs/a.md", 1, "s-second-b" ),
    faRecordPair( 0.5, "specs/a.md", 1, "s-a", "specs/b.md", 1, "s-second-c" ),
    faRecordPair( 0.5, "specs/a.md", 1, "s-b-first", "specs/a.md", 1, "s-second-g" )
  ];
  const vaSorted = faMergeCandidates(
    { version: 1, conflicts: [] }, vaPair
  ).vaReport;

  expect( vaSorted.map(( aRecord ) => [
    aRecord.score, aRecord.first.path, aRecord.first.line,
    aRecord.first.statement_id, aRecord.second.path, aRecord.second.line,
    aRecord.second.statement_id
  ])).toEqual([
    [ 0.5, "specs/a.md", 1, "s-a", "specs/a.md", 1, "s-second-a" ],
    [ 0.5, "specs/a.md", 1, "s-a", "specs/a.md", 1, "s-second-b" ],
    [ 0.5, "specs/a.md", 1, "s-a", "specs/b.md", 1, "s-second-c" ],
    [ 0.5, "specs/a.md", 1, "s-a", "specs/b.md", 2, "s-second-d" ],
    [ 0.5, "specs/a.md", 1, "s-b-first", "specs/a.md", 1, "s-second-g" ],
    [ 0.5, "specs/a.md", 2, "s-a-line-2", "specs/a.md", 1, "s-second-f" ],
    [ 0.5, "specs/b.md", 1, "s-b", "specs/a.md", 1, "s-second-e" ],
    [ 0.4, "specs/0.md", 1, "s-low", "specs/0.md", 1, "s-low-second" ]
  ]);
});

// @proves s-37a70o
// @proves s-s1tiy9
// @proves s-jorvck
// @proves s-o3lq0h
// @proves s-axobha
/* {#it-wfc9cg} */ test( "merging refreshes detected candidates, preserves review state, filters reports and keeps ranked history", () => {
  const aSeedPairs = [
    faPair( "current", 0.2 ),
    faPair( "stale", 0.1 ),
    faPair( "incorrect", 0.1 ),
    faPair( "resolved", 0.1 ),
    faPair( "open", 0.1 )
  ];
  const aSeed = faMergeCandidates(
    { version: 1, conflicts: [] }, aSeedPairs
  ).aUpdated;
  const fsId = ( sName ) => `s-${sName}-first`;
  const aRecord = ( sName ) => aSeed.conflicts.find(( aItem ) => (
    aItem.first.statement_id === fsId( sName )
  ));
  const aCurrent = aRecord( "current" );
  aCurrent.status = "open";
  aCurrent.last_reviewed_at = "2026-11-01T00:00:00.000Z";
  aRecord( "incorrect" ).status = "incorrect";
  aRecord( "resolved" ).status = "resolved";
  aRecord( "open" ).status = "open";

  const aRefresh = faPair( "current", 0.95, "specs/current-updated.md", 7 );
  const aNew = faPair( "fresh", 0.8 );
  const aRefreshed = faMergeCandidates( aSeed, [ aRefresh, aNew ] );
  const aCurrentAfter = aRefreshed.aUpdated.conflicts.find(( aItem ) => (
    aItem.id === aCurrent.id
  ));
  expect( aCurrentAfter ).toMatchObject({
    status: "open",
    score: 0.95,
    last_reviewed_at: "2026-11-01T00:00:00.000Z",
    first: { path: "specs/current-updated.md", line: 7 }
  });
  expect( aRefreshed.aUpdated.conflicts.find(( aItem ) => (
    aItem.first.statement_id === fsId( "fresh" )
  )).status ).toBe( "new" );
  expect( aRefreshed.aUpdated.conflicts.map(( aItem ) => aItem.status )).toEqual(
    expect.arrayContaining([ "new", "open", "incorrect", "resolved" ])
  );
  expect( aRefreshed.vaReport.map(( aItem ) => aItem.first.statement_id )).toEqual([
    fsId( "current" ), fsId( "fresh" ), fsId( "open" )
  ]);
  expect( aRefreshed.vaReport[ 0 ].score ).toBeGreaterThan( aRefreshed.vaReport[ 1 ].score );

  const vaTied = [
    faPair( "z-last", 0.5, "specs/z.md", 1 ),
    faPair( "b-later", 0.5, "specs/b.md", 2 ),
    faPair( "b-first", 0.5, "specs/b.md", 1 )
  ];
  const aOrdered = faMergeCandidates(
    { version: 1, conflicts: [] }, vaTied
  );
  expect( aOrdered.vaReport.map(( aItem ) => aItem.first.statement_id )).toEqual([
    fsId( "b-first" ), fsId( "b-later" ), fsId( "z-last" )
  ]);

  const aHistory = faPair( "historical", 0.01 );
  const aStoredHistory = faMergeCandidates(
    { version: 1, conflicts: [] }, [ aHistory ]
  ).aUpdated;
  const vaRanked = Array.from({ length: 1001 }, ( _, n ) => (
    faPair( `rank-${n}`, 1 - n / 2000 )
  ));
  const aCapped = faMergeCandidates( aStoredHistory, vaRanked );
  expect( aCapped.nDetected ).toBe( 1000 );
  expect( aCapped.aUpdated.conflicts ).toHaveLength( 1001 );
  expect( aCapped.aUpdated.conflicts.some(( aItem ) => (
    aItem.first.statement_id === fsId( "historical" )
  ))).toBe( true );
  expect( aCapped.aUpdated.conflicts.some(( aItem ) => (
    aItem.first.statement_id === fsId( "rank-1000" )
  ))).toBe( false );
});
