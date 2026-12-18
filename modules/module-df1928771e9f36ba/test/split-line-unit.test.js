"use strict";

const { fvsLineForSplit } = require( "../../../test/migration-test-api.js" );

// @proves s-5fldjm
/* {#ut-gy3kfz} */ test( "preserves the source bullet and propagates the probe flag to each split statement", () => {
  const aSpec = {
    vsLine: [ "  - {#s-parent parts=alpha,beta probe} The statement." ],
    vaBlock: [{ sKind: "bullet", vnLine: [ 0 ] }]
  };
  const aSplit = {
    aMarker: { nBlock: 0, sId: "s-parent", bProbe: true },
    vtLabel: [[ "alpha", "s-alpha" ], [ "beta", "s-beta" ]]
  };

  expect( fvsLineForSplit( aSpec, aSplit )).toEqual([
    "  - {#s-alpha surface=alpha probe} {s-parent} applied to the alpha.",
    "  - {#s-beta surface=beta probe} {s-parent} applied to the beta."
  ]);
});
