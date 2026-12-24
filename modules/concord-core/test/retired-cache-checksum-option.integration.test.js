"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @spec specs/command-architecture.md
// @proves s-0s28zu
/* {#it-xt3zse} */ test( "the migration guide retires checksum mode in favor of clean", () => {
  const sGuide = fs.readFileSync(
    path.join( require("path").resolve(__dirname, "../../../test"), "../docs/migration-20261213.md" ), "utf8"
  );
  expect( sGuide ).toContain( "--cache-checksum" );
  expect( sGuide ).toContain( "concord clean" );
});

// @proves s-6v1maj
/* {#it-mnlub5} */ test( "Concord rejects retired checksum-mode command syntax", () => {
  const { faDispatchPlan } = require( "../scripts/concord.js" );
  const { asCommands, fsBinaryForCommand } = require(
    "../scripts/concord-command-dispatch.js"
  );
  expect( faDispatchPlan(
    [ "spec-map", "--cache-checksum", "--assign" ], "/package/bin",
    { asCommands, fsBinaryForCommand }
  )).toBeNull();
});
