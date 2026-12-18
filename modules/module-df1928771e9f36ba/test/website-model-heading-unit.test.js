"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );

const sPathSite = path.join( __dirname, "../../../site/index.html" );

// @proves s-wnqo2u
// @proves s-0mj7lm
/* {#ut-vl6b60} */ test( "the Concord model section has its specified heading", () => {
  const sHtml = fs.readFileSync( sPathSite, "utf8" );
  const aSection = sHtml.match(
    /<section class="model" id="concord-model">([\s\S]*?)<\/section>/
  );
  assert.ok( aSection, "the Concord model section exists" );
  const aHeading = aSection[ 1 ].match( /<h2>([\s\S]*?)<\/h2>/ );
  assert.ok( aHeading, "the Concord model section has a heading" );
  assert.strictEqual( aHeading[ 1 ].trim(),
    "From human intent to tested code, every step stays connected." );
  expect( aSection[ 1 ] ).toContain( "assets/concord-link-model.svg" );
  expect( aSection[ 1 ] ).toContain( "Specification</td><td>Nothing outside the spec set" );
  expect( aSection[ 1 ] ).toContain( "Test unit</td><td>Specification statements" );
  expect( aSection[ 1 ] ).toContain( "Code region</td><td>Specification statements and test units" );
});
