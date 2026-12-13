"use strict";

const assert = require( "assert" );
const { fzSummary } = require( "../scripts/modularize-summary.js" );

// @proves s-hiuha7
// @proves s-4k7klr
// @proves s-yb28n8
/* {#ut-j28ve3} */ test( "modularize summary emits the naming worklist and current open count", () => {
  let sOut = "";
  const nExit = fzSummary({ sMode: "summary" }, {
    modules: [{ id: "module-1234567890abcdef",
      specification_ids: [ "s-one", "s-two" ], name: "Core API" }]
  }, { vaOpen: [{}, {}] }, ( s ) => { sOut += s; });

  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( JSON.parse( sOut ), {
    modules: [{ id: "module-1234567890abcdef",
      specification_ids: [ "s-one", "s-two" ], name: "Core API" }],
    open_recommendations: 2,
    instructions: [
      "For each module with no saved name, ask the model to propose a concise 1-to-4-word name based on its listed specification statements; names stay with the module's anchor implementation group as specifications and other implementation groups change.",
      "Save each accepted name with concord modularize --name <module-id> <name>.",
      "After naming the modules, run concord modularize --next to review recommendations."
    ]
  });
  assert.strictEqual( fzSummary({ sMode: "count" }, { modules: [] },
    { vaOpen: [] }, () => { throw new Error( "wrong mode wrote output" ); }), null );
});
