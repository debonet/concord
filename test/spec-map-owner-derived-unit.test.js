"use strict";

const { fasOwnerDerived } = require( "../scripts/spec-map-index.js" );

// @proves s-s7wgz7
/* {#ut-dkeozg} */ test( "derives the owner set from counted statement owners", () => {
  const aCall = {
    vaStmtCounted: [
      { sPath: "spec/a.md" },
      { sPath: "spec/b.md" },
      { sPath: "spec/a.md" }
    ]
  };

  expect( fasOwnerDerived( aCall )).toEqual(new Set([ "spec/a.md", "spec/b.md" ]));
  expect( fasOwnerDerived({ vaStmtCounted: [] })).toEqual(new Set());
});
