"use strict";

const { fbInScope } = require( "../scripts/path-scope.js" );

// @spec modules/module-df1928771e9f36ba/specs/relationship-analysis.md
// @proves s-4a03d8
/* {#ut-7ez34r} */ test( "scope accepts all paths or only named paths", () => {
  const aEntry = { sPath: "test/a.test.js" };
  expect( fbInScope( null, aEntry )).toBe( true );
  expect( fbInScope( new Set([ aEntry.sPath ]), aEntry )).toBe( true );
  expect( fbInScope( new Set([ "test/b.test.js" ]), aEntry )).toBe( false );
});
