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

// @proves s-0nmcwv
/* {#ut-0raup4} */ test( "JavaScript wrapper declarations do not carry into another file", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aHeader = { nLineCode: 2, nLineDoc: 0 };
  const aDeclaringFile = {
    asnComment: new Set([ 1 ]),
    maText: new Map([[ 1, "@test-wrapper wrappedTest" ]])
  };
  const aOtherFile = { asnComment: new Set(), maText: new Map() };

  expect( aReader.freCallWrapper( aDeclaringFile, aHeader )).toEqual(
    expect.any( RegExp )
  );
  expect( aReader.freCallWrapper( aOtherFile, aHeader )).toBeNull();
});
