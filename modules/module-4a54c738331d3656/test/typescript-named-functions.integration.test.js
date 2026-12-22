"use strict";

const { faReaders } = require( "../scripts/languages/index.js" );

// @proves s-5sx69i
/* {#it-kr0c1h} */ test( "TypeScript reader returns named functions and methods with source ranges", () => {
  const aTypescript = faReaders(
    new Proxy({}, { get: () => () => ({}) })
  ).get( "typescript" );
  const sText = [
    "export function parse<T>(input: T): T { return input; }",
    "class Worker { run(value: string) { const nested = () => value; return nested(); } }",
    "interface Contract { call(): void; }"
  ].join( "\n" );

  expect( aTypescript.fvaNamedFunction({ sPath: "src/worker.ts", sText })
    .map(({ sName, nStartLine, nEndLine }) => ({ sName, nStartLine, nEndLine }))
  ).toEqual([
    { sName: "parse", nStartLine: 1, nEndLine: 1 },
    { sName: "run", nStartLine: 2, nEndLine: 2 },
    { sName: "nested", nStartLine: 2, nEndLine: 2 }
  ]);
  expect( aTypescript.fvaNamedFunction({
    sPath: "src/invalid.ts", sText: "export function broken( {"
  })).toEqual( [] );
});
