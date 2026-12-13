"use strict";

const fCreateCss = require( "../scripts/languages/css.js" );

// @proves s-5sx69i
/* {#ut-lwb6nt} */ test( "CSS has no named function or method source regions", () => {
  const sText = [
    ".card { width: calc(100% - var(--gutter)); }",
    "@media (min-width: 40rem) { .card { width: 100%; } }"
  ].join( "\n" );

  const aReader = fCreateCss({});
  expect( aReader.fvaNamedFunction({ sPath: "src/card.css", sText }))
    .toEqual( [] );
});

// @proves s-5sx69i
/* {#ut-cm0g3k} */ test( "CSS path reader returns no named function regions", () => {
  expect( fCreateCss.fvaNamedFunctionForPath(
    ".card { color: red; }", "src/card.css"
  )).toEqual( [] );
});
