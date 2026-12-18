"use strict";

const assert = require( "node:assert/strict" );
const fJavaScript = require( "../modules/module-4a54c738331d3656/scripts/languages/javascript.js" );

// @proves s-lwbls1
// @proves s-9guyrl
// @proves s-z7g07z
// @proves s-lwbls1
/* {#it-xp5e8z} */ test( "JSX collection keeps markup text and attribute strings out of code", () => {
  const sSource = [
    'const view = <Panel title="test() // @implements s-literal">',
    "  <span>describe(); // @proves s-literal ' quote</span>",
    "</Panel>;"
  ].join( "\n" );
  const aReading = fJavaScript.faReadingForPath( sSource, "src/view.jsx" );
  const nAttribute = sSource.indexOf( "test(" );
  const nText = sSource.indexOf( "describe(" );

  expect( aReading.vsJsx[ nAttribute ]).toBe( "s" );
  expect( aReading.vsJsx[ nText ]).toBe( "j" );
  expect( aReading.sBlanked ).not.toContain( "@implements s-literal" );
  expect( aReading.sBlanked ).not.toContain( "@proves s-literal" );
  expect( aReading.sBlanked ).not.toContain( "test(" );
  expect( aReading.sBlanked ).not.toContain( "describe(" );

  const sExpression = "const view = <Panel>{/* @implements s-hidden@1234567 */}</Panel>;";
  const aExpression = fJavaScript.faReadingForPath( sExpression, "src/view.jsx" );
  const nDirective = sExpression.indexOf( "@implements" );
  expect( aExpression.vsJsx[ nDirective ]).toBeNull();

  const sJavaScript = "const comparison = left < right;";
  const aJavaScript = fJavaScript.faReadingForPath( sJavaScript, "src/view.js" );
  expect( aJavaScript.vsJsx ).toBeNull();
  expect( aJavaScript.sBlanked ).toBe( sJavaScript );
});

// @proves s-lwbls1
// @proves s-9guyrl
// @proves s-z7g07z
/* {#it-9ok43a} */ test( "JSX reading classifies markup and leaves JavaScript alone", () => {
  const sSource = "const view = <Panel title=\"a // b\"><span>text ' // {value}</span></Panel>;";
  const aReading = fJavaScript.faReadingForPath( sSource, "src/view.jsx" );

  assert.equal( aReading.vsJsx[ sSource.indexOf( "Panel" )], "t" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "a // b" )], "s" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "text ' //" )], "j" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "value" )], null );

  const sComment = "const view = <Panel>{/* @implements s-aaaaaa@0000000 */}</Panel>;";
  const aComment = fJavaScript.faReadingForPath( sComment, "src/view.jsx" );
  const nDirective = sComment.indexOf( "@implements" );
  assert.equal( aComment.vsJsx[ nDirective ], null );

  const sJavaScript = "const view = <Panel title=\"x\" />;";
  const aJavaScript = fJavaScript.faReadingForPath( sJavaScript, "src/view.js" );
  assert.equal( aJavaScript.vsJsx, null );
  assert.equal( aJavaScript.sBlanked, sJavaScript );
});

// @proves s-lwbls1
// @proves s-9guyrl
// @proves s-z7g07z
/* {#it-ujn3u0} */ test( "JSX traversal classifies nested elements and their literal values", () => {
  const sSource = [
    'const view = <Panel title="quote \' and // text">',
    "  <button>test( 'not a call' ) // text</button>",
    "</Panel>;"
  ].join( "\n" );
  const aReading = fJavaScript.faReadingForPath( sSource, "src/view.jsx" );

  expect( aReading.vsJsx[ sSource.indexOf( "Panel" )]).toBe( "t" );
  expect( aReading.vsJsx[ sSource.indexOf( "quote" )]).toBe( "s" );
  expect( aReading.vsJsx[ sSource.indexOf( "test(" )]).toBe( "j" );
  expect( aReading.sBlanked ).not.toContain( "test(" );
  expect( aReading.sBlanked ).not.toContain( "// text" );

  const sExpression = "const view = <Panel>{/* @implements s-hidden@1234567 */}</Panel>;";
  const aExpression = fJavaScript.faReadingForPath( sExpression, "src/view.jsx" );
  expect( aExpression.vsJsx[ sExpression.indexOf( "@implements" )]).toBeNull();

  const sJavaScript = "const view = <Panel title=\"@implements s-literal\" />;";
  const aJavaScript = fJavaScript.faReadingForPath( sJavaScript, "src/view.js" );
  expect( aJavaScript.vsJsx ).toBeNull();
  expect( aJavaScript.sBlanked ).toBe( sJavaScript );
});

// @proves s-9guyrl
// @proves s-lwbls1
// @proves s-z7g07z
/* {#it-xh647t} */ test( "JSX traversal classifies nested text and attribute strings", () => {
  const sSource = "const view = <Panel title=\"a // b\"><span>text ' // {value}</span></Panel>;";
  const aReading = fJavaScript.faReadingForPath( sSource, "src/view.jsx" );

  assert.equal( aReading.vsJsx.length, sSource.length );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "Panel" )], "t" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "a // b" )], "s" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "text ' //" )], "j" );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "value" )], null );
  assert.equal( aReading.vsJsx[ sSource.indexOf( "</span>" )], "t" );

  const sExpressionComment = "const view = <Panel>{/* @implements s-aaaaaa@0000000 */}</Panel>;";
  const aExpressionComment = fJavaScript.faReadingForPath(
    sExpressionComment, "src/view.jsx"
  );
  const nComment = sExpressionComment.indexOf( "@implements" );
  assert.equal( aExpressionComment.vsJsx[ nComment ], null );
  assert.equal( aExpressionComment.vsJsx[ nComment + "@implements".length ], null );

  const sJavaScript = "const view = <Panel title=\"x\" />;";
  const aJavaScript = fJavaScript.faReadingForPath( sJavaScript, "src/view.js" );
  assert.equal( aJavaScript.vsJsx, null );
  assert.equal( aJavaScript.sBlanked, sJavaScript );
});
