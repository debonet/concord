"use strict";

const crypto = require( "crypto" );

// @implements s-wgsgz9
// #im-c420df49
// @tested-by #ut-33lw6v
const fsHashForBytes = ( yBytes ) => (
  crypto.createHash( "sha1" ).update( yBytes ).digest( "hex" ).slice( 0, 7 )
);

module.exports = { fsHashForBytes };
