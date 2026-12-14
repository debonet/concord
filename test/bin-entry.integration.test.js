"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );

const sEntry = path.join( __dirname, "..", "bin", "spec-map" );

// @proves s-6v1maj
/* {#it-xwo5mc} */ test( "the legacy spec-map binary is absent", () => {
  assert.strictEqual( fs.existsSync( sEntry ), false );
});
