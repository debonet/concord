"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);

// @proves s-xo7f0b
// @proves s-p54hx2
/* {#ut-ccwk9v} */ test( "creates independent language registries and binds lookups to each registry", () => {
  const aDependencies = {
    ftCommentAt: () => [ 0, "// note", " note" ],
    fsNormal: ( sText ) => sText,
    fsCodeNormal: ( sText ) => sText
  };
  const aFirst = faCreateLanguageRegistry( aDependencies );
  const aSecond = faCreateLanguageRegistry( aDependencies );

  expect( Object.keys( aFirst ).sort()).toEqual([
    "faLanguageForPath", "fbFileForLanguages", "fbTestPathForLanguage",
    "fvsClassForFile", "fsNormalForFile", "ftMaskForPath", "maLanguage"
  ].sort());
  expect( aFirst.maLanguage ).toBeInstanceOf( Map );
  expect( Array.from( aFirst.maLanguage.keys())).toEqual(
    Array.from( aSecond.maLanguage.keys())
  );
  expect( aFirst.maLanguage ).not.toBe( aSecond.maLanguage );

  aFirst.maLanguage.clear();
  expect( aFirst.faLanguageForPath( "src/example.js" )).toBeNull();
  expect( aSecond.faLanguageForPath( "src/example.js" )).toBe(
    aSecond.maLanguage.get( "javascript" )
  );
});
