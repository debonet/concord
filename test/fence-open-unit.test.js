"use strict";

const { reFenceOpen } = require( "../scripts/artifact-markdown-structure.js" );

// @proves s-w2msh4
/* {#ut-lsj8rg} */ test( "a fence opener permits leading whitespace, either marker, and trailing text but requires three markers", () => {
  [ "```", "~~~", "  ```js", "\t~~~~ language" ].forEach(( sLine ) => {
    expect( reFenceOpen.test( sLine )).toBe( true );
  });
  [ "``", "~~", "text ```", "> ``` quoted" ].forEach(( sLine ) => {
    expect( reFenceOpen.test( sLine )).toBe( false );
  });
});
