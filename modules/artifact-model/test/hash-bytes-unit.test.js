"use strict";

const { fsHashForBytes } = require( "../scripts/artifact-byte-identity.js" );

// @proves s-wgsgz9
/* {#ut-33lw6v} */ test( "hashes raw bytes without text decoding or normalization", () => {
  const yBytes = Buffer.from([ 0x00, 0xff, 0x20, 0x0a ]);
  expect( fsHashForBytes( yBytes )).toBe( "c317672" );
  expect( fsHashForBytes( yBytes )).toBe( "c317672" );
  expect( fsHashForBytes( Buffer.from([ 0x00, 0xff, 0x20, 0x0b ])))
    .toBe( "d7bef34" );
});
