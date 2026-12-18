"use strict";

const assert = require( "node:assert/strict" );
const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-lwbls1
// @proves s-9guyrl
/* {#ut-y9igdd} */ test( "JavaScript reading masks JSX literals but leaves JSX and ordinary JS code", () => {
  const sJsx = [
    'const view = <Panel title="test() // @implements s-literal">',
    "  <span>describe(); // @proves s-literal {runTest()}</span>",
    "</Panel>;"
  ].join( "\n" );
  const aJsx = fJavaScript.faReadingForPath( sJsx, "src/view.jsx" );

  assert.equal( aJsx.vsJsx[ sJsx.indexOf( "test()" )], "s" );
  assert.equal( aJsx.vsJsx[ sJsx.indexOf( "describe()" )], "j" );
  assert.equal( aJsx.vsJsx[ sJsx.indexOf( "runTest()" )], null );
  assert.ok( !aJsx.sBlanked.includes( "@implements s-literal" ));
  assert.ok( !aJsx.sBlanked.includes( "@proves s-literal" ));
  assert.ok( aJsx.sBlanked.includes( "runTest()" ));

  const sJavaScript = "const comparison = left < right;";
  const aJavaScript = fJavaScript.faReadingForPath( sJavaScript, "src/view.js" );
  assert.equal( aJavaScript.vsJsx, null );
  assert.equal( aJavaScript.sBlanked, sJavaScript );
});
