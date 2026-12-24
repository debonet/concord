"use strict";

const { faConfigForText, fsProblemLanguage } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

// @proves s-wenl9f
// @proves s-v8p2yk
/* {#ut-ft7ewf} */ test( "language validation requires a non-empty list of supported names", () => {
  [ "javascript", "typescript", "css", "html", "rust", "bash", "python" ]
    .forEach(( sLanguage ) => expect(
      fsProblemLanguage([ sLanguage ])
    ).toBeNull());

  expect( fsProblemLanguage([])).toBe(
    "is not a non-empty array of non-empty strings"
  );
  expect( fsProblemLanguage( "javascript" )).toBe(
    "is not a non-empty array of non-empty strings"
  );
  expect( fsProblemLanguage([ "" ])).toBe(
    "is not a non-empty array of non-empty strings"
  );
  expect( fsProblemLanguage([ "cobol" ])).toBe(
    "names a language other than javascript, typescript, css, html, rust, bash, python"
  );
});

// @proves s-wenl9f
// @proves s-v8p2yk
/* {#ut-nc0i72} */ test( "concord.json validates the configured language list", () => {
  expect( faConfigForText( fsConcordJson({ languages: [ "bash" ]})).aConfig )
    .not.toBeNull();

  [ [], [ "cobol" ], "bash" ].forEach(( vsLanguage ) => {
    const aRead = faConfigForText( fsConcordJson({ languages: vsLanguage }));
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain( "languages" );
  });
});
