"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-4al561
/* {#ut-sv747e} */ test( "spec directory patterns are project-relative and use whole-segment wildcards", () => {
  const aValid = faConfigForText( fsConcordJson({
    spec_directories: [ "specs/*", "packages/*/specs" ]
  }));
  expect( aValid.sProblem ).toBeNull();

  [
    [ "absolute POSIX path", [ "/specs" ]],
    [ "Windows absolute path", [ "C:\\specs" ]],
    [ "parent traversal", [ "../specs" ]],
    [ "embedded parent segment", [ "packages/../specs" ]],
    [ "backslash separators", [ "packages\\*\\specs" ]],
    [ "partial wildcard segment", [ "packages/p*/specs" ]],
    [ "empty pattern list", []],
    [ "non-array pattern list", "specs" ]
  ].forEach(([ _sCase, vsPattern ]) => {
    const aInvalid = faConfigForText( fsConcordJson({
      spec_directories: vsPattern
    }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "spec_directories" );
  });
});

// @proves s-waf6ar
// @proves s-ar5eof
/* {#ut-exa4de} */ test( "spec_directories is optional and must be a non-empty array when present", () => {
  const aAbsent = faConfigForText( fsConcordJson({}));
  expect( aAbsent.sProblem ).toBeNull();
  expect( aAbsent.aConfig ).not.toBeNull();

  const aValid = faConfigForText( fsConcordJson({
    spec_directories: [ "specs" ]
  }));
  expect( aValid.sProblem ).toBeNull();

  [ [], "specs", [ "" ]].forEach(( vsPattern ) => {
    const aInvalid = faConfigForText( fsConcordJson({
      spec_directories: vsPattern
    }));
    expect( aInvalid.aConfig ).toBeNull();
    expect( aInvalid.sProblem ).toContain( "spec_directories" );
  });
});
