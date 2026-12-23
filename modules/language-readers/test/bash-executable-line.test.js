"use strict";

const fCreateBash = require( "../scripts/languages/bash.js" );

// @proves s-j8h3ks
/* {#ut-jmr6fo} */ test( "Bash executable-line reader excludes shell syntax and continued lines", () => {
  const sText = [
    "# comment",
    "",
    "if",
    "then",
    "printf '%s' value",
    "value=1 \\",
    "  + 2",
    "fi",
    "function show",
    "show() {",
    "  echo inside",
    "}",
    "case value in",
    "esac"
  ].join( "\n" );

  expect( fCreateBash.fvnExecutableLineBash( sText )).toEqual([ 5, 6, 11 ]);
});
