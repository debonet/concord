"use strict";

const assert = require( "assert" );
const aBash = require( "../scripts/languages/bash.js" );

// @proves s-wbx0sc
// @proves s-00p5e4
// @proves s-yrnp5s
/* {#it-zgxb2r} */ test( "Bash test-unit source offsets preserve CRLF physical lines", () => {
  const sText = "#!/bin/bash\r\n"
    + "printf '%s\\n' \\\r\n"
    + "  ready\r\n"
    + "printf 'next\\n'\r\n";
  let nOffset = 0;
  const vnLineStart = sText.split( "\n" ).map(( sLine ) => {
    const nStart = nOffset;
    nOffset += sLine.length + 1;
    return nStart;
  });

  const [ aCall ] = aBash({}).fvaTestUnit({
    sPath: "test/run_tests.sh",
    sText,
    aHeader: { nLineCode: 1 },
    vnLineStart
  });

  assert.strictEqual( aCall.nStart, 0 );
  assert.strictEqual( aCall.nEnd, sText.length );
  assert.strictEqual( aCall.nIdentityLine, 3 );
  assert.strictEqual( sText.slice( aCall.nStart, aCall.nEnd ), sText );
});

// @proves s-00p5e4
/* {#it-ei6u4b} */ test( "Bash test-unit identity line counts a CRLF pair once", () => {
  const sText = "#!/bin/bash\r\n# header\r\nprintf 'ready\\n'\r\n";
  let nOffset = 0;
  const vnLineStart = sText.split( "\n" ).map(( sLine ) => {
    const nStart = nOffset;
    nOffset += sLine.length + 1;
    return nStart;
  });
  const [ aUnit ] = aBash({}).fvaTestUnit({
    sPath: "test/run_tests.sh",
    sText,
    aHeader: { nLineCode: 2 },
    vnLineStart
  });

  assert.strictEqual( aUnit.nLine, 2 );
  assert.strictEqual( aUnit.nIdentityLine, 3 );
});

// @proves s-wbx0sc
// @proves s-00p5e4
// @proves s-yrnp5s
/* {#it-ymmb12} */ test( "Bash test-unit identity follows a here-document delimiter", () => {
  for( const sEol of [ "\n", "\r\n" ] ){
    const sText = "cat <<'END'" + sEol
      + "payload" + sEol
      + "END" + sEol
      + "printf 'after\\n'" + sEol;
    let nOffset = 0;
    const vnLineStart = sText.split( "\n" ).map(( sLine ) => {
      const nStart = nOffset;
      nOffset += sLine.length + 1;
      return nStart;
    });

    const [ aCall ] = aBash({}).fvaTestUnit({
      sPath: "test/run_tests.sh",
      sText,
      aHeader: { nLineCode: 0 },
      vnLineStart
    });

    assert.strictEqual( aCall.nStart, 0 );
    assert.strictEqual( aCall.nEnd, sText.length );
    assert.strictEqual( aCall.nIdentityLine, 3 );
    assert.strictEqual( sText.slice( aCall.nStart, aCall.nEnd ), sText );
  }
});
