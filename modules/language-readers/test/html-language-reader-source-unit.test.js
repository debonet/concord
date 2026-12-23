"use strict";

const aHtmlModule = require( "../scripts/languages/html.js" );
const { faReaders } = require( "../scripts/languages/index" );

// @proves s-nachij
/* {#ut-5n6q9g} */ test( "HTML module's reader declares its supported extensions", () => {
  expect( aHtmlModule({}).vsExtension ).toEqual([ ".html", ".htm" ]);
});

// @proves s-qwlue5
/* {#ut-rkwkti} */ test( "HTML source contributes no Concord directive comments", () => {
  const aHtmlReader = aHtmlModule(
    new Proxy({}, { get: () => () => ({}) })
  );

  expect( aHtmlReader.faSource(
    "<!-- @spec specs/example.md -->\n<!-- @proves s-abc123 -->\n"
      + "<!-- @guards s-abc123@1234567 -->\n"
      + "<!-- @test-wrapper test -->\n"
      + "<script>test( 'not a test unit' );</script>"
  )).toEqual({ sMasked: "", asnComment: new Set() });
});

// @proves s-uhmyhr
/* {#ut-aabtof} */ test( "HTML module reports no test files", () => {
  expect( aHtmlModule({}).fbHasTestFiles()).toBe( false );
});

// @proves s-uhmyhr
// @proves s-2t4tbs
/* {#ut-apxkkt} */ test( "HTML reader has no test-file suffixes", () => {
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );

  expect( aHtmlReader.vsTestSuffix ).toEqual( [] );
});

// @proves s-5sx69i
/* {#ut-md9bga} */ test( "HTML module reports no named source functions", () => {
  expect( aHtmlModule.fvaNamedFunctionForPath(
    "<script>function inner(){}</script><p>content</p>", "src/page.html"
  )).toEqual( [] );
});
