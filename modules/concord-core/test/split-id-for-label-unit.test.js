"use strict";

const { fsIdForLabel } = require( "../../../test/migration-test-api.js" );

// @proves s-6ujq8d
/* {#ut-q2a2on} */ test( "resolves a split label to its assigned statement id", () => {
  const aSplit = {
    vtLabel: [ [ "terminal", "s-new001" ], [ "web", "s-new002" ] ]
  };

  expect( fsIdForLabel( aSplit, "terminal" )).toBe( "s-new001" );
  expect( fsIdForLabel( aSplit, "web" )).toBe( "s-new002" );
  expect( fsIdForLabel( aSplit, "native" )).toBeNull();
});
