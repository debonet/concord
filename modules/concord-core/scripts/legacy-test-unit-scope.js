"use strict";

// @implements s-0pez47
// @tested-by #ut-0n7s79
// #im-ea1decb9
const fvaLegacyTestUnitForScope = ( vaLegacyTestUnit, asPathTest ) => (
  vaLegacyTestUnit.filter(( aRef ) => asPathTest.has( aRef.sTestPath ))
);

module.exports = { fvaLegacyTestUnitForScope };
