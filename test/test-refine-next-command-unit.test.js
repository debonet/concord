"use strict";

const { fsNextCommand } = require( "../scripts/test-refine.js" );

// @proves s-dinlgw
/* {#ut-t1y97c} */ test( "builds the same-shard continuation and adds diagnostics at file boundaries", () => {
  expect( fsNextCommand( "concord", { sValue: "2/5" }, false ))
    .toBe( "concord migrate test-refine --next --shard 2/5" );
  expect( fsNextCommand( "bin/concord", null, true ))
    .toBe( "bin/concord diagnostics && bin/concord migrate test-refine --next" );
});
