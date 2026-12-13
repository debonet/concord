"use strict";

const { faScoreForCall } = require( "../scripts/spec-map-index.js" );

// @proves s-wrdbhk
/* {#ut-z2o182} */ test( "scores distinctive terms found case-sensitively in the test name or body", () => {
  const aCall = {
    vsNameEnclosing: [ "outer fooBar" ],
    sBody: "return bazqux;"
  };

  expect( faScoreForCall( aCall, [ "fooBar", "bazqux", "missing" ])).toEqual({
    aCall,
    vsTerm: [ "fooBar", "bazqux" ],
    zScore: 2
  });
  expect( faScoreForCall( aCall, [ "FooBar" ])).toEqual({
    aCall,
    vsTerm: [],
    zScore: 0
  });
});
