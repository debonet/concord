// @spec specs/concord-process.md
"use strict";

const { faLanguageForPath } = require( "../scripts/spec-map-index.js" );

// @proves s-3fzgrr
/* {#ut-hp3oum} */ test( "routes source paths to their dedicated language readers", () => {
  [
    [ "src/example.js", "javascript" ],
    [ "src/example.ts", "typescript" ],
    [ "src/example.rs", "rust" ],
    [ "src/example.css", "css" ],
    [ "src/example.html", "html" ],
    [ "src/example.sh", "bash" ]
  ].forEach(([ sPath, sName ]) => {
    expect( faLanguageForPath( sPath )?.sName ).toBe( sName );
  });

  expect( faLanguageForPath( "src/example.unknown" )).toBeNull();
});
