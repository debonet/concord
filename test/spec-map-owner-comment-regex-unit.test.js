"use strict";

const { reOwnerText, reOwnerLine } = require( "../scripts/spec-map-index.js" );

// @proves s-5un01z
/* {#ut-7bdl6q} */ test( "JavaScript owner directives require the line-comment form and a Markdown path", () => {
  expect( reOwnerText.test( " @spec specs/a.md" )).toBe( true );
  expect( reOwnerText.test( " @tested-by test/a.test.js" )).toBe( false );
  const vsOwner = reOwnerLine.exec( "// @spec specs/a.md" );
  expect( vsOwner[ 0 ]).toBe( "// @spec specs/a.md" );
  expect( vsOwner[ 1 ]).toBe( "specs/a.md" );
  [
    "/* @spec specs/a.md */", "// @spec", "// @spec specs/a.txt",
    "// @spec specs/a.md trailing"
  ].forEach(( sLine ) => expect( reOwnerLine.test( sLine )).toBe( false ));
});
