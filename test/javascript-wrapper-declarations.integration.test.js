"use strict";

const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-pjx54j
/* {#it-4jjeby} */ test( "JavaScript wrapper declarations are restricted to exact header markers", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aSource = {
    asnComment: new Set([ 1, 2, 3, 4, 5, 6 ]),
    maText: new Map([
      [ 1, "@test-wrapper valid$wrapper" ],
      [ 2, "@test-wrapper valid$wrapper" ],
      [ 3, "@test-wrapper invalid-name" ],
      [ 4, "@test-wrapper valid extra" ],
      [ 5, "@test-wrapper outsideHeader" ],
      [ 6, "@test-wrapper" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aSource, { nLineCode: 5, nLineDoc: 1 }
  );

  expect( "valid$wrapper()" ).toMatch( reWrapper );
  expect( "prefixvalid$wrapper()" ).not.toMatch( reWrapper );
  expect( "invalid-name()" ).not.toMatch( reWrapper );
  expect( "outsideHeader()" ).not.toMatch( reWrapper );
  expect( "valid extra()" ).not.toMatch( reWrapper );

  expect( aReader.freCallWrapper({
    asnComment: new Set([ 1, 2 ]),
    maText: new Map([
      [ 1, "@test-wrapper invalid-name" ], [ 2, "@test-wrapper" ]
    ])
  }, { nLineCode: 3, nLineDoc: 0 })).toBeNull();
});
