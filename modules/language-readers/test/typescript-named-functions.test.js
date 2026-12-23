"use strict";

const { faReaders } = require( "../scripts/languages/index" );
const fCreateTypescript = require( "../scripts/languages/typescript.js" );

// @proves s-5sx69i
/* {#ut-vhwv56} */ test( "TypeScript path reader returns named regions and rejects invalid source", () => {
  const sText = "export function parse<T>(input: T): T { return input; }";

  expect( fCreateTypescript.fvaNamedFunctionForPath( sText, "src/value.ts" )
    .map(({ sName, nStartLine, nEndLine }) => ({ sName, nStartLine, nEndLine }))
  ).toEqual([ { sName: "parse", nStartLine: 1, nEndLine: 1 } ]);
  expect( fCreateTypescript.fvaNamedFunctionForPath(
    "export function broken( {", "src/broken.ts"
  )).toEqual( [] );
});

// @proves s-5sx69i
/* {#ut-nc8dav} */ test( "TypeScript language reader reports named regions from a file", () => {
  const aReader = fCreateTypescript({});
  const sText = [
    "export function parse(input: string): string { return input; }",
    "class Worker { run(value: string) { return value; } }",
    "interface Contract { call(): void; }"
  ].join( "\n" );

  expect( aReader.fvaNamedFunction({ sPath: "src/worker.ts", sText })
    .map(({ sName, nStartLine, nEndLine }) => ({ sName, nStartLine, nEndLine }))
  ).toEqual([
    { sName: "parse", nStartLine: 1, nEndLine: 1 },
    { sName: "run", nStartLine: 2, nEndLine: 2 }
  ]);
});

// @proves s-5sx69i
/* {#ut-k9bisl} */ test( "TypeScript reader returns named regions for a source file", () => {
  const aReader = fCreateTypescript({});

  expect( aReader.fvaNamedFunction({
    sPath: "src/value.ts",
    sText: "export function parse(input: string) { return input; }"
  }).map(({ sName, nStartLine, nEndLine }) => ({
    sName, nStartLine, nEndLine
  }))).toEqual([ { sName: "parse", nStartLine: 1, nEndLine: 1 } ]);
});

// @proves s-5sx69i
/* {#ut-9qtlz0} */ test( "TypeScript reader exposes named nested regions with physical lines", () => {
  const aReader = fCreateTypescript({});
  const sText = [
    "export function parse<T>(input: T): T { return input; }",
    "class Worker { run(value: string) { const nested = () => value; return nested(); } }"
  ].join( "\n" );

  expect( aReader.fvaNamedFunction({
    sPath: "src/value.ts", sText
  }).map(({ sName, nStartLine, nEndLine }) => ({ sName, nStartLine, nEndLine }))
  ).toEqual([
    { sName: "parse", nStartLine: 1, nEndLine: 1 },
    { sName: "run", nStartLine: 2, nEndLine: 2 },
    { sName: "nested", nStartLine: 2, nEndLine: 2 }
  ]);
  expect( aReader.fvaNamedFunction({
    sPath: "src/invalid.ts", sText: "export function broken( {"
  })).toEqual( [] );
});
