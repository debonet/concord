"use strict";

const fnFirstLogicalCommandEndBash = require(
  "../scripts/languages/bash.js"
).fnFirstLogicalCommandEndBashForPath;

// @proves s-yrnp5s
/* {#ut-jak0si} */ test(
  "Bash CRLF continuations and here-document termination match LF boundaries",
  () => {
    const sContinued = "printf 'one' \\\r\n  two\r\necho next\r\n";
    const nContinuedEnd = fnFirstLogicalCommandEndBash( sContinued, 0 );
    expect( sContinued.slice( 0, nContinuedEnd ))
      .toBe( "printf 'one' \\\r\n  two" );

    const sHereDocument = "cat <<E\\\r\nOF\r\npayload\r\nEOF\r\necho next\r\n";
    const nHereDocumentEnd = fnFirstLogicalCommandEndBash(
      sHereDocument, 0
    );
    expect( sHereDocument.slice( 0, nHereDocumentEnd ))
      .toBe( "cat <<E\\\r\nOF\r\npayload\r\nEOF" );
  }
);
