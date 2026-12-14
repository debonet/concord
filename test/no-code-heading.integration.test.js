"use strict";

const { faReportSections } = require(
  "../scripts/diagnostic-sections.js"
);

const aSections = faReportSections({
  fsWords: ( sText ) => sText,
  fvsLineGrouped: ( vaLine ) => vaLine
});

// @proves s-ocpfpw
/* {#it-iph78r} */ test( "reports interactive checks without implementation links", () => {
  const aMap = new Proxy({
    vaNoCode: [{
      aMarker: { sPath: "test/a.test.js", nLine: 8, sId: "i-check" }
    }]
  }, {
    get: ( aTarget, sKey ) => sKey in aTarget ? aTarget[ sKey ] : []
  });

  expect( aSections.fvsSectionLines( aMap )).toContain(
    "interactive checks with no implementation link (1):\n"
      + "  test/a.test.js:8  i-check"
  );
});
