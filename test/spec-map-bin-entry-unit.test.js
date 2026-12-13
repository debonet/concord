"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );

const sEntry = path.join( __dirname, "..", "bin", "spec-map" );

// @proves s-c744tt
/* {#ut-06lrdx} */ test( "bin utility files are extensionless executable Node commands", () => {
  const aMode = fs.statSync( sEntry ).mode;
  assert.notStrictEqual( aMode & 0o111, 0 );
  assert.strictEqual( path.extname( sEntry ), "" );
  const sSource = fs.readFileSync( sEntry, "utf8" );
  assert.strictEqual( sSource.split( "\n" )[ 0 ], "#!/usr/bin/env node" );
});
