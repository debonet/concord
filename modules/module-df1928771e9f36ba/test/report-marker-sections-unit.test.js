"use strict";

const { fvsSectionLines } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-m5k9wy
// @proves s-wc98ss
// @proves s-263wnp
/* {#ut-3bnxxj} */ test( "renders unused definitions and ruling findings", () => {
  const asEmpty = [
    "vaSupersessionBad", "vaObsoleteSpec", "vaDangling", "vaUnderived",
    "vaFollowsBad", "vaUncited", "vaNoCode", "vaNoImplementation",
    "vaStatusConflict", "vaNoTestedBy", "vaNoTestUnit", "vaFileWide",
    "vaLegacyTestedBy", "vaLegacyTestUnit", "vaTestIdentityBad",
    "vaImplementationIdentityBad", "vaCodeRefBad", "vaSideBad", "vaProblem"
  ];
  const aMap = Object.fromEntries( asEmpty.map(( sKey ) => [ sKey, [] ]));
  aMap.vaUnused = [{
    aMarker: { sPath: "specs/a.md", nLine: 8, sId: "d-unused" },
    sTerm: "UnusedTerm"
  }, {
    aMarker: { sPath: "specs/b.md", nLine: 12, sId: "d-unused2" },
    sTerm: "AnotherUnusedTerm"
  }];
  aMap.vaRuling = [{
    sPath: "intent/a.md", nLine: 9,
    sWhat: "RULING (architect) root list lacks arch"
  }, {
    sPath: "specs/b.md", nLine: 14,
    sWhat: "s-midline  mid-line"
  }];

  const vsSection = fvsSectionLines( aMap );

  expect( vsSection ).toEqual(expect.arrayContaining([
    "unused definitions (2):\n"
      + "  specs/a.md:8  d-unused  UnusedTerm\n"
      + "  specs/b.md:12  d-unused2  AnotherUnusedTerm",
    "rulings outside motives (2):\n"
      + "  intent/a.md:9  RULING (architect) root list lacks arch\n"
      + "  specs/b.md:14  s-midline  mid-line"
  ]));
});
