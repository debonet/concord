"use strict";

// @implements s-gpjrnd
// @tested-by #ut-yuk8dc
// #im-982b977e
const fvaLinkAny = ( aTest ) => aTest.vaLink.concat( aTest.vaGuard )
  .sort(( aA, aB ) => aA.nLine - aB.nLine );

module.exports = { fvaLinkAny };
