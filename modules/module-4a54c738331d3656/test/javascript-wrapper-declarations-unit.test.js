"use strict";

const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-pjx54j
/* {#ut-wa97jj} */ test( "wrapper text accepts only a complete identifier declaration", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const fPatternFor = ( sText ) => aReader.freCallWrapper({
    asnComment: new Set([ 1 ]),
    maText: new Map([[ 1, sText ]])
  }, { nLineCode: 2, nLineDoc: 1 });

  expect( "valid$wrapper()" ).toMatch(
    fPatternFor( "@test-wrapper valid$wrapper   " )
  );
  [ "@test-wrapper", "@test-wrapper invalid-name", "@test-wrapper two words" ]
    .forEach(( sText ) => expect( fPatternFor( sText )).toBeNull());
});

// @proves s-pjx54j
/* {#ut-1doxwd} */ test( "wrapper call patterns escape names and reject longer identifiers", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const reWrapper = aReader.freCallWrapper({
    asnComment: new Set([ 0, 2, 3, 4, 5 ]),
    maText: new Map([
      [ 0, "@test-wrapper beforeDocs" ],
      [ 2, "@test-wrapper valid$wrapper" ],
      [ 3, "@test-wrapper valid$wrapper" ],
      [ 4, "@test-wrapper invalid-name" ],
      [ 5, "@test-wrapper bodyOnly" ]
    ])
  }, { nLineCode: 5, nLineDoc: 1 });

  expect( "valid$wrapper()" ).toMatch( reWrapper );
  expect( "prefixvalid$wrapper()" ).not.toMatch( reWrapper );
  expect( "beforeDocs()" ).not.toMatch( reWrapper );
  expect( "invalid-name()" ).not.toMatch( reWrapper );
  expect( "bodyOnly()" ).not.toMatch( reWrapper );
});
