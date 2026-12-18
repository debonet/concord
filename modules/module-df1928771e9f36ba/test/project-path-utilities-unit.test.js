"use strict";

const path = require( "path" );
const { fsPosix } = require( "../scripts/project-path-utilities.js" );

// @proves s-jughkk
/* {#ut-citq6w} */ test( "normalizes project paths to POSIX separators", () => {
  expect( fsPosix( path.join( "project", "nested", "file.js" )))
    .toBe( "project/nested/file.js" );
});
