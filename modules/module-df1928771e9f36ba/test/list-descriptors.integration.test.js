"use strict";

const {
  aListUnproved,
  aListLinkBad,
  aListStale
} = require( "../../../test/diagnostic-test-api.js" );

// @proves s-emmdvh
/* {#it-ocij5f} */ test( "configures statement diagnostic lists 7 through 9", () => {
  expect([
    [ aListUnproved.nList, aListUnproved.sKey, aListUnproved.bComplete ],
    [ aListLinkBad.nList, aListLinkBad.sKey ],
    [ aListStale.nList, aListStale.sKey ]
  ]).toEqual([
    [ 7, "vaUnproved", true ],
    [ 8, "vaLinkBad" ],
    [ 9, "vaStale" ]
  ]);
});
