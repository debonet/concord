// @spec specs/concord-process.md
"use strict";

const assert = require( "assert" );
const { faConfigForText } = require( "../scripts/concord-config.js" );
const { aConfigFixture } = require( "../../../../test/concord-fixture.js" );

const fRead = ( vaSuite ) => faConfigForText( JSON.stringify({
  ...aConfigFixture, suites: vaSuite
}) );

// @proves s-56dxwc
// @proves s-k17i03
/* {#ut-bn3pjc} */ test( "suite schemas accept valid suite members and reject invalid member fields", () => {
  const aValid = fRead([
    { name: "unit", directories: [ "test" ]},
    { name: "web", directories: [ "packages/web/test" ]}
  ]);
  assert.ok( aValid.aConfig );

  const vaInvalid = [
    [{ directories: [ "test" ]}],
    [{ name: "", directories: [ "test" ]}],
    [{ name: "unit", directories: []}],
    [{ name: "unit", directories: "test" }],
    [{ name: "unit", directories: [ "../outside" ]}]
  ];
  vaInvalid.forEach(( vaSuite ) => {
    const aInvalid = fRead( vaSuite );
    assert.strictEqual( aInvalid.aConfig, null );
    assert.match( aInvalid.sProblem, /suites/i );
  });
});
