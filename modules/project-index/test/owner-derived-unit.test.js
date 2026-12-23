"use strict";

const { fasOwnerDerived } = require( "../scripts/test-owner-analysis.js" );

// @proves s-s7wgz7
/* {#ut-dkeozg} */ test( "derives test-unit owners from the paths of its counted statements", () => {
  expect( fasOwnerDerived({ vaStmtCounted: [
    { sPath: "specs/a.md" }, { sPath: "specs/b.md" }
  ] })).toEqual(new Set([ "specs/a.md", "specs/b.md" ]));
  expect( fasOwnerDerived({ vaStmtCounted: [] })).toEqual(new Set());
});
