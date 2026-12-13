"use strict";

const { fbInvokesConcord } = require( "../scripts/concord-init-build.js" );

// @proves s-3kekog
/* {#ut-n4jz0d} */ test( "recognizes executable Concord commands but ignores comments, strings and here-documents", () => {
  expect( fbInvokesConcord( "concord validate", "validate" )).toBe( true );
  expect( fbInvokesConcord( "VALIDATE=1 concord validate", "validate" )).toBe( true );

  [
    "# concord validate",
    "echo 'concord validate'",
    'printf "concord validate"',
    "cat <<'END'\nconcord validate\nEND"
  ].forEach(( sCommand ) => {
    expect( fbInvokesConcord( sCommand, "validate" )).toBe( false );
  });

  expect( fbInvokesConcord( null, "validate" )).toBe( false );
});
