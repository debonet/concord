"use strict";

const { favzRaised } = require( "../scripts/spec-coverage-window.js" );

// @proves s-446dq0
/* {#ut-hbkczm} */ test( "coverage window deltas isolate source hits for the current test", () => {
  expect( favzRaised(
    { "src/a.js": [ 1, 4 ], "src/b.js": [ 0 ] },
    { "src/a.js": [ 1, 6, 2 ], "src/b.js": [ 0 ] }
  )).toEqual({ "src/a.js": [ 1, 2, 2, 2 ] });

  expect( favzRaised({}, { "src/new.js": [ 1, 0 ]})).toEqual({
    "src/new.js": [ 0, 1 ]
  });

  expect( favzRaised(
    { "src/a.js": [ 4, 3 ] },
    { "src/a.js": [ 1, 3, 0 ], "src/b.js": [ 0 ] }
  )).toEqual({});
});
