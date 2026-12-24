"use strict";

const { fzMain } = require( "../scripts/concord.js" );
const { faDispatchPlan } = require( "../scripts/concord.js" );
const { asCommands, fsBinaryForCommand } = require(
  "../scripts/concord-command-dispatch.js"
);

// @proves s-6v1maj
/* {#ut-ojptst} */ test( "former cache-checksum invocations require the canonical commands", () => {
  expect( faDispatchPlan(
    [ "concord", "--cache-checksum", "--hash", "s-example" ], "/package/bin",
    { asCommands, fsBinaryForCommand }
  )).toBeNull();
  let sErr = "";
  expect( fzMain(
    [ "concord", "--cache-checksum", "--hash", "s-example" ], "/project",
    () => {}, ( s ) => { sErr += s; }
  )).toBe( 2 );
  expect( sErr ).toMatch( /usage: concord <utility>/ );
});
