"use strict";

const { fsSlugForHeading } = require(
  "../scripts/artifact-markdown-structure.js"
);

// @proves s-swch4h
/* {#ut-cmerc1} */ test( "heading slugs lowercase text and collapse punctuation boundaries", () => {
  expect( fsSlugForHeading( "## Build and Test" )).toBe( "build-and-test" );
  expect( fsSlugForHeading( "### API: Input/Output!!!" ))
    .toBe( "api-input-output" );
  expect( fsSlugForHeading( "## Héllo—World" )).toBe( "héllo-world" );
  expect( fsSlugForHeading( "#### -- Edge --" )).toBe( "edge" );
});
