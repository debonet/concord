"use strict";

const { fsLineForCall } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-ns2gme
/* {#ut-8pw3sr} */ test( "call diagnostics display the source line, label, and free-text name", () => {
  expect( fsLineForCall({
    sPath: "test/odd.test.js",
    nLine: 0,
    sName: "claude-opus, `token`"
  }, "candidate: ")).toBe(
    "test/odd.test.js:1  candidate: claude-opus, `token`"
  );
  expect( fsLineForCall({
    sPath: "test/plain.test.js",
    nLine: 19,
    sName: ""
  }, "")).toBe( "test/plain.test.js:20  " );
});
