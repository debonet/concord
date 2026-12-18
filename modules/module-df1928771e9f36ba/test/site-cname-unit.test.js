"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @spec modules/module-df1928771e9f36ba/specs/website.md
// @proves s-kscpcg
/* {#ut-3zb1da} */ test( "the site CNAME names inconcord.dev", () => {
  const sCname = path.join( __dirname, "../../../site/CNAME" );
  expect( fs.readFileSync( sCname, "utf8" ).trim() ).toBe( "inconcord.dev" );
});
