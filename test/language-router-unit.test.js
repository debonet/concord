// @spec specs/concord-process.md
"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);

// @proves s-3fzgrr
// @proves s-48cda2
/* {#ut-hp3oum} */ test( "routes source paths to their dedicated language readers", () => {
  const { faLanguageForPath } = faCreateLanguageRegistry(() => ({}));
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
