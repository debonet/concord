"use strict";

const { fsWords } = require( "../scripts/source-text-utilities.js" );

// @proves s-7n2p4c
/* {#ut-dv68hf} */ test( "keeps the first eight space-delimited words", () => {
  expect( fsWords( "one two three four five six seven eight nine ten" ))
    .toBe( "one two three four five six seven eight" );
});
