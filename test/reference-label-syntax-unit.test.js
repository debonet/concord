// @spec specs/artifact-model.md
"use strict";

const { reRefLabel } = require( "../scripts/artifact-reference-syntax.js" );

// @proves s-y462l3
/* {#ut-m1exjg} */ test( "label references use a type letter and a lowercase alphanumeric label", () => {
  [ "s-?goal", "m-?ruling1", "g-?abc123" ].forEach(( sRef ) => {
    expect( reRefLabel.exec( sRef )).not.toBeNull();
  });
  [ "s-?", "s-?Upper", "s-?two-words", "?goal", "ss-?goal" ]
    .forEach(( sRef ) => expect( reRefLabel.exec( sRef )).toBeNull());
});
