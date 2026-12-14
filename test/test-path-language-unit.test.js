"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);

// @proves s-3oxidy
// @proves s-te9wza
// @proves s-0abyvp
// @proves s-7q4m9v
/* {#ut-vpf3ef} */ test( "recognizes test paths using language suffixes or a language predicate", () => {
  const { fbTestPathForLanguage } = faCreateLanguageRegistry(() => ({}));
  const aSuffixLanguage = { vsTestSuffix: [ "js", "jsx" ] };
  expect( fbTestPathForLanguage( aSuffixLanguage, "test/math.test.js" ))
    .toBe( true );
  expect( fbTestPathForLanguage( aSuffixLanguage, "test/math.test.jsx" ))
    .toBe( true );
  expect( fbTestPathForLanguage( aSuffixLanguage, "test/math.js" ))
    .toBe( false );
  expect( fbTestPathForLanguage( aSuffixLanguage, "test/helper.js" ))
    .toBe( false );
  expect( fbTestPathForLanguage( { vsTestSuffix: [] }, "test/math.test.js" ))
    .toBe( false );

  const aPredicateLanguage = {
    vsTestSuffix: [ "js" ],
    fbIsTestPath: ( sPath ) => sPath.endsWith( ".spec.ts" )
  };
  expect( fbTestPathForLanguage( aPredicateLanguage, "test/math.spec.ts" ))
    .toBe( true );
  expect( fbTestPathForLanguage( aPredicateLanguage, "test/math.test.js" ))
    .toBe( false );
});
