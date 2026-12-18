"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRoot = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @proves s-7f2d80
// @proves s-20552a
/* {#it-49a2c0} */ test( "dated guide defines the stamped specification-link migration", () => {
  const sGuide = fs.readFileSync(
    path.join( sDirRoot, "docs", "migration-20261212.md" ), "utf8"
  );

  expect( sGuide ).toMatch( /Remove hashes from specification links/ );
  expect( sGuide ).toMatch( /2027-03-11/ );
  expect( sGuide ).toMatch(
    /preserving all statement, implementation-group, and test-unit\s+ids/
  );
});
