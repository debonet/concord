"use strict";

const { fbHeaderPlace } = require( "../scripts/link-propose-apply.js" );

// @proves s-97oh4r
/* {#ut-gjm02w} */ test( "CSS charset rules leave no header place for Concord links", () => {
  expect( fbHeaderPlace( "src/charset.css", "@charset \"UTF-8\";\n" ) )
    .toBe( false );
  expect( fbHeaderPlace( "src/style.css", "a { color: red; }\n" ) )
    .toBe( true );
  expect( fbHeaderPlace( "src/main.js", "@charset \"UTF-8\";\n" ) )
    .toBe( true );
});
