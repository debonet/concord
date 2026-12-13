"use strict";

const { fsProblemString } = require( "../scripts/concord-config.js" );

// @proves s-am7qu4
/* {#ut-pcx7fi} */ test( "string validation accepts non-empty strings only", () => {
  [ "Concord", " " ].forEach(( sName ) => {
    expect( fsProblemString( sName )).toBeNull();
  });
  [ "", null, 1, [], {} ].forEach(( xName ) => {
    expect( fsProblemString( xName )).toBe( "is not a non-empty string" );
  });
});
