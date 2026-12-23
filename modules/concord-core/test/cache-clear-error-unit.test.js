"use strict";

const { fzMain: fzClean } = require( "../scripts/clean.js" );

// @spec specs/command-architecture.md
// @proves s-7wb5lg
/* {#ut-enj078} */ test( "reports a cache-clear error on stderr and exits with status 1", () => {
  let sOut = "";
  let sErr = "";

  const cExit = fzClean(
    [], "/project",
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; },
    { fClearCache: () => { throw new Error( "fixture removal failure" ); } }
  );

  expect({ cExit, sOut, sErr }).toEqual({
    cExit: 1,
    sOut: "",
    sErr: "concord clean: unable to clear cache: fixture removal failure\n"
  });
});
