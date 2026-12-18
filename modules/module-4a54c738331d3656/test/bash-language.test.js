"use strict";

const assert = require( "assert" );
const path = require( "path" );
const aBash = require( "../scripts/languages/bash.js" );

// @proves s-b4h2tr
/* {#ut-slkd1x} */ test( "Bash trace parsing resolves paths and deduplicates lines", () => {
  const maTrace = aBash.fvaTraceBash(
    "__CONCORD_COV__src/main.sh:4__ command\n"
      + "__CONCORD_COV__src/main.sh:4__ repeated\n"
      + "__CONCORD_COV__/external/child.sh:9__ command\r\n"
      + "not a trace\n",
    "/project"
  );
  assert.deepStrictEqual(
    Array.from( maTrace, ([ sPath, vnLine ]) => [ sPath, Array.from( vnLine ) ]),
    [
      [ path.resolve( "/project", "src/main.sh" ), [ 4 ] ],
      [ path.resolve( "/external/child.sh" ), [ 9 ] ]
    ]
  );
});

// @proves s-00p5e4
// @proves s-9mj5o1
// @proves s-iygaes
// @proves s-wt2uai
/* {#ut-il54o1} */ test( "Bash test-unit source ranges count CRLF as one physical line", () => {
  const sText = "#!/bin/bash\r\n# header\r\nprintf 'ready\\n'\r\n";
  let nOffset = 0;
  const vnLineStart = sText.split( "\n" ).map(( sLine ) => {
    const nStart = nOffset;
    nOffset += sLine.length + 1;
    return nStart;
  });
  const vaUnit = aBash({}).fvaTestUnit({
    sPath: "test/run_tests.sh", sText,
    aHeader: { nLineCode: 2 }, vnLineStart
  });
  const [ aUnit ] = vaUnit;

  assert.strictEqual( vaUnit.length, 1 );
  assert.strictEqual( aUnit.sName, "run_tests" );
  assert.strictEqual( aUnit.nLine, 2 );
  assert.strictEqual( aUnit.nIdentityLine, 3 );
  assert.strictEqual( aUnit.nStart, 0 );
  assert.strictEqual( aUnit.nEnd, sText.length );
  assert.strictEqual( aUnit.sBody, sText );
});

// @proves s-tty9h2
/* {#ut-oyi82z} */ test( "Bash test readers do not declare a test wrapper", () => {
  assert.strictEqual( aBash({}).freCallWrapper(), null );
});
