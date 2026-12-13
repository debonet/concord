"use strict";

const { fsTreePage } = require( "../scripts/tree.js" );

// @proves s-jgwtzn
/* {#ut-gfco3p} */ test( "tree page renders Suggested changes from the current-report flag", () => {
  const sWithoutReport = fsTreePage({ bHasModuleReport: false });
  expect( sWithoutReport ).not.toMatch( /id="tab-suggested"/ );

  const sWithCurrentReport = fsTreePage({ bHasModuleReport: true });
  const nModules = sWithCurrentReport.indexOf( 'id="tab-modules"' );
  const nSuggested = sWithCurrentReport.indexOf( 'id="tab-suggested"' );
  const nMotives = sWithCurrentReport.indexOf( 'id="tab-m"' );
  expect( nSuggested ).toBeGreaterThan( nModules );
  expect( nSuggested ).toBeLessThan( nMotives );
  expect( sWithCurrentReport ).toMatch( /Suggested changes/ );
});
