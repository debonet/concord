"use strict";

const aIndex = require( "../../project-index/scripts/relationship-index.js" );
const fs = require( "node:fs" );
const path = require( "node:path" );

// @proves s-bnd065
/* {#it-m2b8x3} */ test( "relationship index does not export diagnostic renderers", () => {
  expect( aIndex.fvsSectionLines ).toBeUndefined();
  expect( aIndex.fsReport ).toBeUndefined();
});

// @proves s-bnd065
/* {#it-cnbblz} */ test( "relationship index does not import report renderers", () => {
  const sIndexSource = fs.readFileSync(
    path.join( require("path").resolve(__dirname, "../../../test"), "../modules/project-index/scripts/relationship-index.js" ), "utf8"
  );
  expect( sIndexSource ).not.toMatch( /concord-report(?:-sections)?\.js/ );
});
