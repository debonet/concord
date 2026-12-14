"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const sPathComposition = path.join(
  __dirname, "../scripts/diagnostic-report-composition.js"
);
const sCompositionSource = fs.readFileSync( sPathComposition, "utf8" );

// @spec specs/command-architecture.md
// @proves s-k4md8p
// @proves s-76jlkx
// @proves s-ua0rth
/* {#ut-5ynag2} */ test( "report composition imports diagnostic sections directly", () => {
  expect( sCompositionSource ).toMatch(
    /require\(\s*"\.\/diagnostic-sections\.js"\s*\)/
  );
});
