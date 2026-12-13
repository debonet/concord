"use strict";

const { LinkWriter } = require( "../scripts/link-propose-apply.js" );

// @proves s-7rz4pu
// @proves s-491kbz
/* {#ut-ouikix} */ test( "report includes changes and summary counts", () => {
  const writer = Object.create( LinkWriter.prototype );
  writer.vsOut = [
    "src/service.js:4  + @tested-by #ut-example",
    "src/service.js:5  skipped @tested-by #ut-other  cannot express measured region"
  ];
  writer.acCount = {
    added: 1, restamped: 2, tested: 1, skipped: 1, refused: 0
  };

  expect( writer.fsReport()).toBe([
    "src/service.js:4  + @tested-by #ut-example",
    "src/service.js:5  skipped @tested-by #ut-other  cannot express measured region",
    "Applied: 1 added, 2 re-stamped, 1 tested-by, 1 skipped, 0 refused",
    ""
  ].join( "\n" ));
});
