"use strict";

const assert = require( "node:assert/strict" );
const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-6t6hbx
/* {#ut-4ai3t2} */ test( "JSX text and attribute strings receive distinct normalization classes", () => {
  const sSource = "const e = <p title=\"a  b\">Hello ,\n    world {value}</p>;";
  const aReading = fJavaScript.faReadingForPath( sSource, "src/example.jsx" );
  const vsClass = fJavaScript.fvsClassForReading( aReading );

  const nText = sSource.indexOf( "Hello" );
  const nTextEnd = sSource.indexOf( "{value}" );
  assert.ok( vsClass.slice( nText, nTextEnd ).every(( sClass ) => sClass === "j" ));

  const nValue = sSource.indexOf( "a  b" );
  assert.deepStrictEqual(
    vsClass.slice( nValue, nValue + "a  b".length ),
    [ "l", "l", "l", "l" ]
  );
  const nExpression = sSource.indexOf( "value" );
  assert.deepStrictEqual(
    vsClass.slice( nExpression, nExpression + "value".length ),
    [ "c", "c", "c", "c", "c" ]
  );
});
