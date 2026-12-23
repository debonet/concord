"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sRoot = path.resolve( __dirname, "../../.." );

// @spec modules/concord-core/specs/concord-core/build.md
// @proves s-e2k4p9
// @proves s-9r4b2q
/* {#ut-4dxg7p} */ test( "npm exposes canonical Concord commands without the reamp alias", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( sRoot, "package.json" ), "utf8"
  ));
  expect( aPackage.scripts ).toMatchObject({
    validate: "bin/concord validate",
    remap: "bin/concord remap",
    clean: "bin/concord clean",
    diagnostics: "bin/concord diagnostics",
    query: "bin/concord query",
    "find-conflicts": "bin/concord find-conflicts"
  });
  expect( aPackage.scripts ).not.toHaveProperty( "reamp" );
});
