"use strict";

const assert = require( "node:assert/strict" );
const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-5b1pwd
// @proves s-9guyrl
// @proves s-nl54ky
/* {#ut-913m9m} */ test( "JavaScript JSX parser is extension-gated and rejects invalid JSX without throwing", () => {
  const sValid = "const view = <Card title=\"a // b\">hello ' world</Card>;";
  const aProgram = fJavaScript.faProgramForPath( sValid, "src/view.jsx" );

  assert.equal( aProgram.type, "Program" );
  const aElement = aProgram.body.flatMap(( aStatement ) => (
    aStatement.declarations || []
  )).map(( aDeclaration ) => aDeclaration.init )
    .find(( aNode ) => aNode?.type === "JSXElement" );
  assert.ok( aElement );
  assert.equal( aElement.openingElement.attributes[ 0 ].value.value, "a // b" );
  assert.equal( aElement.children[ 0 ].value, "hello ' world" );
  assert.equal(
    fJavaScript.faProgramForPath( sValid, "src/view.js" ), null
  );
  assert.equal( fJavaScript.faProgramForPath( sValid, "src/view.mjs" ), null );
  assert.equal( fJavaScript.faProgramForPath( sValid, "src/view.cjs" ), null );
  assert.equal(
    fJavaScript.faProgramForPath( "const view = <Card>", "src/broken.jsx" ),
    null
  );
});
