"use strict";

const assert = require( "assert" );
const { fsModuleValidationIssue } = require( "../scripts/module-validation.js" );

// @proves s-bb4aa3
/* {#ut-mvld15} */ test( "module cycle findings retain the ordered cycle path in rendered output", () => {
  assert.strictEqual( fsModuleValidationIssue({
    path: "modules/a/src/index.js",
    line: 17,
    message: "module dependency cycle: module-a -> module-b -> module-a",
    module_ids: [ "module-a", "module-b" ]
  }), "(66) modules/a/src/index.js:17  module dependency cycle: "
    + "module-a -> module-b -> module-a [module-a, module-b]" );
});
