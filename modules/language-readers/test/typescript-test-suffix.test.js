"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-ghis6o
// @proves s-2t4tbs
/* {#ut-n9hp01} */ test( "TypeScript test discovery advertises both .ts and .tsx suffixes", () => {
  expect( fCreateTypeScript({}).vsTestSuffix ).toEqual([ "ts", "tsx" ]);
});
