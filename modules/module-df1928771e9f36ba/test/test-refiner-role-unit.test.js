"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @spec modules/module-df1928771e9f36ba/specs/test-refinement.md
// @proves s-7p1sk3
/* {#ut-zf48o5} */ test( "test-refiner treats checklist dimensions as prompts with reasons", () => {
  const sRole = fs.readFileSync(
    path.join( __dirname, "../../../roles/test-refiner.md" ), "utf8"
  );

  expect( sRole ).toContain(
    "Record why a dimension is not applicable when that is not obvious."
  );
});
