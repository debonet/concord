"use strict";

const { fzArch } = require( "../../../test/query-test-api.js" );

// @proves s-8wn2ou
/* {#ut-9f1dyn} */ test( "prints the arch-root list and succeeds when it is empty", () => {
  const faReader = ( sText ) => ({
    fvaSpec: () => [{ sPath: "specs/a.md", sText }],
    aParseCache: undefined
  });
  const vaOutput = [];

  expect( fzArch( faReader(
    "# A\n\n* {#s-arc001 <arch} An architectural decision.\n"
  ), ( sText ) => vaOutput.push( sText ))).toBe( 0 );
  expect( vaOutput.join( "" )).toContain( "statements rooted in arch (1):" );
  expect( vaOutput.join( "" )).toContain( "specs/a.md" );
  expect( vaOutput.join( "" )).toContain( "s-arc001  An architectural decision." );

  vaOutput.length = 0;
  expect( fzArch( faReader( "# A\n\n* {#s-plain1} A regular statement.\n" ),
    ( sText ) => vaOutput.push( sText ))).toBe( 0 );
  expect( vaOutput ).toEqual([ "statements rooted in arch (0):\n" ]);
});
