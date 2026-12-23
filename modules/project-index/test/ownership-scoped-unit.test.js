"use strict";

const { faOwnershipScoped } = require( "../scripts/test-owner-analysis.js" );

// @proves s-bnd036
// @proves s-14d9bc
/* {#ut-0csmtw} */ test( "filters ownership findings to the selected spec's test files", () => {
  const aOwnership = {
    vsPathNoOwner: [ "test/selected.test.js", "test/other.test.js" ],
    vaUnresolved: [
      { sPath: "test/selected.test.js", nLine: 2 },
      { sPath: "test/other.test.js", nLine: 4 }
    ],
    vaRemovable: [
      { sPath: "test/selected.test.js", nLine: 1 },
      { sPath: "test/other.test.js", nLine: 1 }
    ]
  };

  expect( faOwnershipScoped( aOwnership, new Set([ "test/selected.test.js" ]) ))
    .toEqual({
      vsPathNoOwner: [ "test/selected.test.js" ],
      vaUnresolved: [{ sPath: "test/selected.test.js", nLine: 2 }],
      vaRemovable: [{ sPath: "test/selected.test.js", nLine: 1 }]
    });
  expect( faOwnershipScoped( aOwnership, null )).toEqual( aOwnership );
});
