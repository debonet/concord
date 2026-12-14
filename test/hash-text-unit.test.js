"use strict";

const crypto = require( "crypto" );
const { fsHashForText } = require( "../scripts/artifact-text-identity.js" );

// @proves s-g8r0ur
// @proves s-qln1ta
// @proves s-rapf8f
/* {#ut-g5ily8} */ test( "text hashing returns the first seven lowercase SHA-1 digits of UTF-8 input", () => {
  [ "normalized statement text", "Unicode: café 🧪" ].forEach(( sText ) => {
    const sExpected = crypto.createHash( "sha1" )
      .update( sText, "utf8" ).digest( "hex" ).slice( 0, 7 );
    expect( fsHashForText( sText )).toBe( sExpected );
    expect( fsHashForText( sText )).toMatch( /^[0-9a-f]{7}$/ );
  });
});
