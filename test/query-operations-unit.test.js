"use strict";

const assert = require( "assert" );
const { faQueryOperations } = require( "../scripts/query-operations.js" );

// @spec specs/command-architecture.md
// @proves s-hbugc9
/* {#ut-wr21v8} */ test( "query operation composition exposes its command handlers", () => {
  const aOperations = faQueryOperations({});

  [ "fzQuery", "fzList", "fzRecord", "fzWorklist", "fzAnswers" ]
    .forEach(( sName ) => {
      assert.strictEqual( typeof aOperations[ sName ], "function", sName );
    });
});
