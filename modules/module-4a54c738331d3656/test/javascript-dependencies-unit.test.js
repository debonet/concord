"use strict";

const assert = require( "node:assert/strict" );
const fs = require( "node:fs" );
const path = require( "node:path" );
const vm = require( "node:vm" );
const babelParser = require( "@babel/parser" );
const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-0fwl0f
/* {#ut-atmhrq} */ test( "JavaScript dependency reader extracts static imports and leaves uncertain targets unexamined", () => {
  const aRead = fJavaScript.faDependenciesForPath(
    'import "./local.js"; // require("./comment.js")\nrequire(makePath());\n',
    "src/a.js"
  );
  assert.deepStrictEqual( aRead, {
    bParsed: true,
    vaDependency: [
      { sSpecifier: "./local.js", nLine: 1, sKind: "ImportDeclaration" }
    ],
    vaUnexamined: [
      { nLine: 2, sReason: "require uses a computed or non-string path" }
    ]
  });

  const aMalformed = fJavaScript.faDependenciesForPath( "const = ;", "src/a.js" );
  assert.strictEqual( aMalformed.bParsed, false );
  assert.deepStrictEqual( aMalformed.vaDependency, [] );
  assert.strictEqual( aMalformed.vaUnexamined[ 0 ].nLine, 1 );
  assert.match( aMalformed.vaUnexamined[ 0 ].sReason, /^could not parse src\/a\.js:/ );
});

// @proves s-r4c7m2
/* {#ut-j8k2mx} */ test( "JavaScript dependency reader reports string-literal dynamic imports", () => {
  const aRead = fJavaScript.faDependenciesForPath(
    'async function load(){ return import("./lazy.js"); }', "src/a.js"
  );
  assert.deepStrictEqual( aRead, {
    bParsed: true,
    vaDependency: [
      { sSpecifier: "./lazy.js", nLine: 1, sKind: "dynamic import" }
    ],
    vaUnexamined: []
  });
});

// @proves s-0fwl0f
// @proves s-r4c7m2
/* {#ut-vuzcv7} */ test( "JavaScript AST reader returns dependency references", () => {
  const aProgram = {
    type: "Program",
    body: [{
      type: "ImportDeclaration",
      source: {
        type: "StringLiteral",
        value: "./local.js",
        loc: { start: { line: 1 }}
      }
    }, {
      type: "ImportExpression",
      source: {
        type: "StringLiteral",
        value: "./lazy.js",
        loc: { start: { line: 2 }}
      }
    }]
  };
  assert.deepStrictEqual(
    fJavaScript.faDependenciesForProgram( aProgram ).vaDependency,
    [
      { sSpecifier: "./local.js", nLine: 1, sKind: "ImportDeclaration" },
      { sSpecifier: "./lazy.js", nLine: 2, sKind: "dynamic import" }
    ]
  );
});

// @proves s-0fwl0f
/* {#ut-woig30} */ test( "JavaScript reader adapter forwards source and path to dependency parser", () => {
  const sPath = path.join( __dirname, "../scripts/languages/javascript.js" );
  const sSource = fs.readFileSync( sPath, "utf8" );
  const aProgram = babelParser.parse( sSource, { sourceType: "unambiguous" });
  const aDeclaration = aProgram.program.body.find(( aNode ) => (
    aNode.type === "VariableDeclaration"
    && aNode.declarations.some(( aItem ) => aItem.id.name === "fCreate")
  ));
  const aFactory = aDeclaration.declarations.find(( aItem ) => (
    aItem.id.name === "fCreate"
  )).init;
  const aMethod = aFactory.body.properties.find(( aProperty ) => (
    aProperty.key.name === "fvaDependencies"
  ));
  const sMethod = sSource.slice( aMethod.value.start, aMethod.value.end );
  const vaCall = [];
  const aExpected = {
    bParsed: true,
    vaDependency: [
      { sSpecifier: "./local.js", nLine: 1, sKind: "ImportDeclaration" }
    ],
    vaUnexamined: []
  };
  const fAdapter = vm.runInNewContext( "(" + sMethod + ")", {
    faDependenciesForJavaScript: ( sText, sFilePath ) => {
      vaCall.push([ sText, sFilePath ]);
      return aExpected;
    }
  });
  const aFile = { sText: 'import "./local.js";\n', sPath: "src/a.js" };

  assert.strictEqual( fAdapter( aFile ), aExpected );
  assert.deepStrictEqual( vaCall, [[ aFile.sText, aFile.sPath ]]);
});
