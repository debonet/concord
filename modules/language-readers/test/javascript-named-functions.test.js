"use strict";

const { fvaNamedFunctionForPath } = require( "../scripts/languages/javascript.js" );
const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-5sx69i
/* {#ut-7t8p4k} */ test( "JavaScript named-function regions preserve nesting and physical lines", () => {
  const sText = [
    "const outer = ( value ) => {",
    "  function inner(){ return value; }",
    "  return inner();",
    "};",
    "const handler = function () {",
    "  return true;",
    "};",
    "const api = {",
    "  run(){ return true; },",
    "  [\"computed\"](){ return false; }",
    "};",
    "class Worker {",
    "  async start(){ const nested = () => true; return nested(); }",
    "  #stop(){}",
    "}"
  ].join( "\n" );
  const vaRegion = fvaNamedFunctionForPath( sText, "src/worker.js" );

  expect( vaRegion.map(({ sName, nStartLine, nEndLine }) => (
    { sName, nStartLine, nEndLine }
  ))).toEqual([
    { sName: "outer", nStartLine: 1, nEndLine: 4 },
    { sName: "inner", nStartLine: 2, nEndLine: 2 },
    { sName: "handler", nStartLine: 5, nEndLine: 7 },
    { sName: "run", nStartLine: 9, nEndLine: 9 },
    { sName: "computed", nStartLine: 10, nEndLine: 10 },
    { sName: "start", nStartLine: 13, nEndLine: 13 },
    { sName: "nested", nStartLine: 13, nEndLine: 13 },
    { sName: "stop", nStartLine: 14, nEndLine: 14 }
  ]);
  expect( sText.slice( vaRegion[ 0 ].nStart, vaRegion[ 0 ].nEnd ))
    .toContain( "function inner()" );
});

// @proves s-5sx69i
/* {#ut-lsguo7} */ test( "JavaScript language reader exposes named-function regions", () => {
  const aReader = fJavascript({});

  expect( aReader.fvaNamedFunction({
    sPath: "src/worker.js",
    sText: "function run(){ return true; }"
  }).map(({ sName, nStartLine, nEndLine }) => ({ sName, nStartLine, nEndLine }))
  ).toEqual([{ sName: "run", nStartLine: 1, nEndLine: 1 }]);
  expect( aReader.fvaNamedFunction({
    sPath: "src/broken.js", sText: "export function broken( {"
  })).toEqual([]);
});

// @proves s-5sx69i
/* {#ut-79af8g} */ test( "JavaScript named-function reader returns empty for absent or invalid declarations", () => {
  expect( fvaNamedFunctionForPath(
    "const text = \"function fake() {}\"; // function commented() {}\n",
    "src/plain.js"
  )).toEqual( [] );
  expect( fvaNamedFunctionForPath(
    "export function broken( {", "src/broken.js"
  )).toEqual( [] );
});
