"use strict";

const { reMarker } = require( "../scripts/spec-map-observations.js" );

// @proves s-s94pmp
// @proves s-xz2yo9
/* {#ut-4gbp84} */ test( "observation marker syntax captures ids and optional target text", () => {
  expect( Array.from( "{#o-abc123} A title".match( reMarker ))).toEqual([
    "{#o-abc123}", "abc123", undefined
  ]);
  expect( Array.from( "{#o-?} A placeholder".match( reMarker ))).toEqual([
    "{#o-?}", "?", undefined
  ]);
  expect( Array.from(
    "{#o-abc123 >s-def456@123abcd,i-789abc} A title".match( reMarker )
  )).toEqual([
      "{#o-abc123 >s-def456@123abcd,i-789abc}",
      "abc123",
      "s-def456@123abcd,i-789abc"
    ]);

  [ "{#o-ABC123}", "{#o-abc12}", "{#o-abc123  >s-def456}" ]
    .forEach(( sText ) => expect( sText.match( reMarker )).toBe( null ));
});
