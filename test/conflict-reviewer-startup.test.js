"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sRole = fs.readFileSync(
  path.join( __dirname, "..", "roles", "conflict-reviewer.md" ), "utf8"
);

// @proves s-6yh3bx
/* {#ut-sdkyje} */ test( "conflict reviewer uses only its assigned candidate and stops when none is available", () => {
  expect( sRole ).toMatch(
    /use that exact object and do not run `--nextreview`/i
  );
  expect( sRole ).toMatch(
    /run `concord find-conflicts --nextreview` as your first review action/i
  );
  expect( sRole ).toMatch(
    /If its `candidate` is `null`, return `not_assigned`.*and stop/s
  );
  expect( sRole ).toMatch( /Do not try another command or candidate/i );
});
