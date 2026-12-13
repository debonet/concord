"use strict";

const { fnAfterGroup, fnAfterTemplate } = require( "../scripts/spec-map-index.js" );

// @proves s-k9c32y
/* {#ut-q7fhva} */ test( "consumes bracket and template groups through their closer or end of source", () => {
  const sNested = "[[\"row ]\", { value: 1 }]] next";
  expect( fnAfterGroup( sNested, 0 )).toBe( sNested.indexOf( " next" ));

  const sUnterminated = "[[\"row\", 1] test( \"must not be read\", () => {} );";
  expect( fnAfterGroup( sUnterminated, 0 )).toBe( sUnterminated.length );

  const sEscapedQuote = "[\"value \\\" ] still quoted\", 1] tail";
  expect( fnAfterGroup( sEscapedQuote, 0 )).toBe( sEscapedQuote.indexOf( " tail" ));

  const sTemplate = "`table \\` text`( \"test\" )";
  expect( fnAfterTemplate( sTemplate, 0 ))
    .toBe( sTemplate.indexOf( "( \"test\" )" ));
  expect( fnAfterTemplate( "`unterminated template", 0 ))
    .toBe( "`unterminated template".length );
});
