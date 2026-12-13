"use strict";

const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-pjx54j
// @proves s-b01rqk
/* {#ut-z5oppv} */ test( "JavaScript wrapper recognition includes header owner lines and excludes body lines", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aSource = {
    asnComment: new Set([ 0, 1, 3 ]),
    maText: new Map([
      [ 0, "@spec specs/wrapper.md" ],
      [ 1, "@test-wrapper wrappedTest" ],
      [ 3, "@test-wrapper bodyOnly" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aSource, { nLineCode: 2, nLineDoc: 0 }
  );

  expect( "wrappedTest()" ).toMatch( reWrapper );
  expect( "bodyOnly()" ).not.toMatch( reWrapper );
});
