"use strict";

const { vtListRefusing } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-o2x8cs
// @proves s-h8nkcp
// @proves s-ol2dmr
// @proves s-bnd043
/* {#ut-vzs96h} */ test( "the gate registry contains all refusing diagnostic categories", () => {
  const vaCodeRefusing = vtListRefusing.find(([ aList ]) => (
    aList.sKey === "vaCodeRefBad"
  ));
  [ "malformed", "no such hand check", "stale hash" ].forEach(( sReason ) => {
    expect( vaCodeRefusing[ 1 ]({ sKind: "checks", sReason })).toBe( true );
  });
  const vaNoCode = vtListRefusing.find(([ aList ]) => (
    aList.sKey === "vaNoCode"
  ));
  expect( vaNoCode[ 1 ]({})).toBe( true );
  const vaLinkBad = vtListRefusing.find(([ aList ]) => (
    aList.sKey === "vaLinkBad"
  ));
  expect( vaLinkBad[ 1 ]({ bIdAbsent: true })).toBe( true );
  expect( vaLinkBad[ 1 ]({ bIdAbsent: false })).toBe( false );
  const vaRootBad = vtListRefusing.find(([ aList ]) => (
    aList.sKey === "vaRootBad"
  ));
  expect( vaRootBad[ 1 ]({ bIdAbsent: true })).toBe( true );
  const vaRederive = vtListRefusing.find(([ aList ]) => (
    aList.sKey === "vaRederive"
  ));
  expect( vaRederive[ 1 ]({})).toBe( true );
  expect( vtListRefusing.map(([ aList ]) => [ aList.nList, aList.sKey ])
    .sort(( aA, aB ) => aA[ 0 ] - aB[ 0 ])).toEqual([
    [ 7, "vaUnproved" ], [ 8, "vaLinkBad" ], [ 9, "vaStale" ],
    [ 10, "vaIncomplete" ], [ 13, "vaRootBad" ],
    [ 16, "vaRederive" ], [ 22, "vaDangling" ], [ 26, "vaFollowsBad" ],
    [ 28, "vaNoCode" ], [ 31, "vaNoImplementation" ],
    [ 33, "vaCodeRefBad" ],
    [ 34, "vaObsBad" ], [ 35, "vaCitationDangling" ],
    [ 36, "vaStatusConflict" ], [ 37, "vaSupersessionBad" ],
    [ 38, "vaSideBad" ], [ 40, "vaTestIdentityBad" ],
    [ 40, "vaUnitTestStructureBad" ], [ 45, "vaImplementationIdentityBad" ]
  ]);
  expect( vtListRefusing.every(([, fRefuses ]) => typeof fRefuses === "function"))
    .toBe( true );
});
