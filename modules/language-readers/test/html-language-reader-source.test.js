"use strict";

const { faReaders } = require( "../scripts/languages/index.js" );
const aHtmlModule = require( "../scripts/languages/html.js" );

// @proves s-nachij
/* {#it-7o6pof} */ test( "HTML reader declares its supported file extensions", () => {
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );

  expect( aHtmlReader.vsExtension ).toEqual([ ".html", ".htm" ]);
});

// @proves s-uhmyhr
/* {#it-wndy41} */ test( "HTML reader never classifies an HTML file as a test file", () => {
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );

  expect( aHtmlReader.fbHasTestFiles()).toBe( false );
});

// @proves s-uhmyhr
/* {#it-5f6c0b} */ test( "HTML reader parses no test units from an HTML source", () => {
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );

  expect( aHtmlReader.fvaTestUnit({
    sPath: "test/page.test.html",
    sText: "<script>test( 'not a test unit' );</script>"
  })).toEqual( [] );
});

// @proves s-qwlue5
/* {#it-usk3j3} */ test( "HTML reader has no test wrapper or directive gap line", () => {
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );

  expect( aHtmlReader.freCallWrapper()).toBe( null );
  expect( aHtmlReader.fbDirectiveGapLine()).toBe( false );
});

// @proves s-5sx69i
/* {#it-nm1c9x} */ test( "HTML reader returns no named function regions", () => {
  const aHtmlReader = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "html" );

  expect( aHtmlReader.fvaNamedFunction({
    sPath: "src/page.html",
    sText: "<script>function inner(){}</script><p>content</p>"
  })).toEqual( [] );
});
