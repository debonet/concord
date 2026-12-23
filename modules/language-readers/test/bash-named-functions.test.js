"use strict";

const assert = require( "assert" );
const aBash = require( "../scripts/languages/bash.js" );

// @proves s-5sx69i
/* {#ut-ymxd2p} */ test( "Bash named-function regions preserve nesting and physical lines", () => {
  const sText = [
    "# hidden() {}",
    "function outer() {",
    "  printf '%s\\n' '{ literal }'",
    "  inner() { echo nested; }",
    "}",
    "run() { echo done; }",
    "unfinished() {"
  ].join( "\n" );
  const vaRegion = aBash.fvaNamedFunctionForPath( sText, "src/run.sh" );

  assert.deepStrictEqual( vaRegion.map(({ sName, nStartLine, nEndLine }) => (
    { sName, nStartLine, nEndLine }
  )), [
    { sName: "outer", nStartLine: 2, nEndLine: 5 },
    { sName: "inner", nStartLine: 4, nEndLine: 4 },
    { sName: "run", nStartLine: 6, nEndLine: 6 }
  ]);
  assert.strictEqual( sText.slice( vaRegion[ 0 ].nStart, vaRegion[ 0 ].nEnd )
    .includes( "inner()" ), true );
  assert.deepStrictEqual(
    aBash.fvaNamedFunctionForPath( "echo no declaration\n", "src/run.sh" ),
    []
  );
});

// @proves s-5sx69i
/* {#ut-3k1yig} */ test( "Bash reader exposes named-function regions from a file", () => {
  const aReader = aBash({});
  const vaRegion = aReader.fvaNamedFunction({
    sPath: "src/tool.sh",
    sText: [
      "# hidden() {}",
      "function run() {",
      "  echo ready",
      "}"
    ].join( "\n" )
  });

  assert.deepStrictEqual( vaRegion.map(({ sName, nStartLine, nEndLine }) => (
    { sName, nStartLine, nEndLine }
  )), [ { sName: "run", nStartLine: 2, nEndLine: 4 } ]);
  assert.deepStrictEqual( aReader.fvaNamedFunction({
    sPath: "src/empty.sh", sText: "echo ready"
  }), []);
});
