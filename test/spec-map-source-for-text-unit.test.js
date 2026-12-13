"use strict";

const { faSourceForText } = require( "../scripts/spec-map-index.js" );

// @proves s-0nmcwv
// @proves s-m7xrlq
/* {#ut-3chgp4} */ test( "source preparation applies the selected language's comment reading", () => {
  const sJavaScript = [
    "// @test-wrapper wrappedTest",
    "const wrappedTest = test;",
    ""
  ].join( "\n" );
  const aJavaScript = faSourceForText(
    sJavaScript, "test/example.test.js"
  );
  expect( aJavaScript.aHeader.nLineCode ).toBe( 1 );
  expect( aJavaScript.reCallWrapper ).toBeInstanceOf( RegExp );
  expect( aJavaScript.reCallWrapper.source ).toContain( "wrappedTest" );

  const sRust = [
    'const TEXT: &str = r#"// @proves s-abc123@1234567"#;',
    "/* outer /* nested */ comment */",
    ""
  ].join( "\n" );
  const aRust = faSourceForText( sRust, "test/example.test.rs" );
  const nLiteral = sRust.indexOf( 'r#"// @proves' );
  expect( aRust.sMasked.length ).toBe( sRust.length );
  expect( aRust.sMasked.slice( nLiteral, nLiteral + 'r#"// @proves s-abc123@1234567"#'.length ) )
    .toBe( " ".repeat( 'r#"// @proves s-abc123@1234567"#'.length ));
  expect( aRust.asnComment ).toEqual(new Set([
    sRust.indexOf( "/* outer" )
  ]));
});
