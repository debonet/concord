"use strict";

const { fbObject } = require( "../scripts/concord-config.js" );

// @proves s-zstgty
/* {#ut-ntk19z} */ test( "JSON root predicate accepts objects but excludes null and arrays", () => {
  expect( fbObject({})).toBe( true );
  expect( fbObject({ name: "Concord" })).toBe( true );
  [ null, [], [ "value" ], "text", 1, true, undefined ].forEach(( xValue ) => {
    expect( fbObject( xValue )).toBe( false );
  });
});
