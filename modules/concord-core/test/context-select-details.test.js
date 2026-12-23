"use strict";

const { faSelectDetails } = require( "../scripts/context.js" );

// @proves s-iokfxu
// @proves s-1fnspp
// @proves s-hsm1y3
/* {#ut-jdqqsn} */ test( "context selection preserves intent and includes complete node details", () => {
  const sIntent = "Preserve this request verbatim.\nKeep its second line.";
  const sLargeSource = "BEGIN-LONG-CODE\n" + "x".repeat( 2000 ) + "\nEND-LONG-CODE";
  const aSelection = faSelectDetails({
    sRole: "fixer", sIntent, nBudget: 180
  }, [{
    sType: "c", sKey: "src/large.js", sPath: "src/large.js",
    nDistance: 1, vsVia: [], vaLocation: [], sContent: sLargeSource
  }, {
    sType: "c", sKey: "src/small.js", sPath: "src/small.js",
    nDistance: 1, vsVia: [], vaLocation: [], sContent: "const value = 7;"
  }]);

  expect( aSelection.sProblem ).toBeNull();
  expect( aSelection.aPack.nEstimate ).toBeLessThanOrEqual( 180 );
  expect( aSelection.aPack.sOut ).toContain(
    `Intent:\n\`\`\`\n${sIntent}\n\`\`\``
  );
  expect( aSelection.aPack.sOut ).toContain( "src/large.js" );
  expect( aSelection.aPack.sOut ).not.toContain( "BEGIN-LONG-CODE" );
  expect( aSelection.aPack.sOut ).toContain( "const value = 7;" );
});
