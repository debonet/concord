"use strict";

const { faReportSections } = require(
  "../scripts/diagnostic-sections.js"
);

const aSections = faReportSections({
  fsWords: ( sText ) => sText,
  fvsLineGrouped: ( vaLine ) => vaLine
});

// @spec modules/module-df1928771e9f36ba/specs/legacy-test-kind-classification.md
// @proves s-8efsh0
/* {#ut-wth8vp} */ test( "formats unresolved legacy test identities for classification", () => {
  const aMap = new Proxy({
    vaTestIdentityBad: [{
      sPath: "test/legacy.test.js",
      nLine: 7,
      sProblem: "unresolved legacy #t- marker requires human kind classification"
    }]
  }, {
    get: ( aTarget, sKey ) => sKey in aTarget ? aTarget[ sKey ] : []
  });

  expect( aSections.fvsSectionTestIdentityBad( aMap )).toContain(
    "test identity marker problems (1):\n"
      + "  test/legacy.test.js:7  unresolved legacy #t- marker requires human kind classification"
  );
});
