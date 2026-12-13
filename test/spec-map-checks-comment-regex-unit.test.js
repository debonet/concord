"use strict";

const {
  reChecksText, reChecksLine, reChecksBlock, reChecksLoose
} = require( "../scripts/spec-map-index.js" );

// @proves s-5un01z
/* {#ut-xh04dj} */ test( "JavaScript check directives use exact comment syntax", () => {
  const sLine = "// @checks i-abc123@abcdef1";
  const sBlock = "/* @checks i-abc123@abcdef1 */";

  expect( reChecksText.test( "@checks i-abc123@abcdef1" )).toBe( true );
  expect( reChecksLine.test( sLine )).toBe( true );
  expect( reChecksBlock.test( sBlock )).toBe( true );
  expect( Array.from( reChecksLoose.exec( "@checks i-abc123@abcdef1" )))
    .toEqual([ "@checks i-abc123@abcdef1", "i-abc123", "abcdef1" ]);

  [
    "/* @checks i-abc123@abcdef1 */",
    "// @checks i-abc123@abcdef1 trailing",
    "// @checks i-ABC123@abcdef1",
    "// @checks i-abc123@abcdef1 extra"
  ].forEach(( sText ) => expect( reChecksLine.test( sText )).toBe( false ));
  [
    "// @checks i-abc123@abcdef1",
    "/* @checks i-abc123@abcdef1 */ trailing",
    "/* @checks i-ABC123@abcdef1 */"
  ].forEach(( sText ) => expect( reChecksBlock.test( sText )).toBe( false ));
  expect( reChecksText.test( "@tested-by #ut-abc123" )).toBe( false );
});
