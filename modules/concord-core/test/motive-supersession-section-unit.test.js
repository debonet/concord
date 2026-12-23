"use strict";

const { fvsSectionLines } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-sxksqw
/* {#ut-vbyhun} */ test( "reports invalid motive supersession entries as list 37", () => {
  const aMap = Object.fromEntries([
    "vaSupersessionBad", "vaObsoleteSpec", "vaDangling", "vaUnused",
    "vaUnderived", "vaRuling", "vaFollowsBad", "vaUncited", "vaNoCode",
    "vaNoImplementation", "vaStatusConflict", "vaNoTestedBy", "vaNoTestUnit",
    "vaFileWide", "vaLegacyTestedBy", "vaLegacyTestUnit", "vaTestIdentityBad",
    "vaImplementationIdentityBad", "vaCodeRefBad", "vaSideBad", "vaProblem"
  ].map(( sKey ) => [ sKey, [] ]));
  aMap.vaSupersessionBad = [{
    sPath: "intent/blue.md", nLine: 11,
    sText: "{#m-blue superseded-by=m-missing}",
    sReason: "replacement motive does not resolve"
  }];

  expect( fvsSectionLines( aMap )).toContain(
    "invalid motive supersession entries (1):\n"
      + "  intent/blue.md:11  {#m-blue superseded-by=m-missing} "
      + " (replacement motive does not resolve)"
  );
});
