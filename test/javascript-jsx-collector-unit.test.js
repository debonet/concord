"use strict";

const assert = require( "node:assert/strict" );
const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-lwbls1
/* {#ut-eqbjh9} */ test( "JSX traversal classifies literal descendants without consuming expression code", () => {
  const sSource = [
    'const view = <Panel title="test() // @implements s-literal">',
    "  <span>describe(); // @proves s-literal {runTest()}</span>",
    "</Panel>;"
  ].join( "\n" );
  const aReading = fJavaScript.faReadingForPath( sSource, "src/view.jsx" );

  assert.equal( aReading.vsJsx.length, sSource.length );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "<Panel" )], "t" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "test()" )], "s" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "describe()" )], "j" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "runTest()" )], null );
  assert.ok( !aReading.sBlanked.includes( "@implements s-literal" ));
  assert.ok( !aReading.sBlanked.includes( "@proves s-literal" ));
  assert.ok( !aReading.sBlanked.includes( "describe()" ));
  assert.ok( aReading.sBlanked.includes( "runTest()" ));
});
