"use strict";

const assert = require( "assert" );
const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-ovyl2e
/* {#ut-zm74mw} */ test( "JavaScript reader reports only source comments", () => {
  const aReader = fCreateJavaScript({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });
  const sText = "const literal = \"// text\"; // line comment\n"
    + "/* block comment */\n";

  assert.deepStrictEqual( aReader.ftComments({ sPath: "src/file.js", sText }), [
    [ sText.indexOf( "// line comment" ) ],
    [ sText.indexOf( "/* block comment */" ) ]
  ]);
});
