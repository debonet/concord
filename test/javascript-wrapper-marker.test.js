"use strict";

const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-pjx54j
/* {#it-6mpza7} */ test( "JavaScript reader uses declared wrappers from the file header", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aSource = {
    asnComment: new Set([ 1, 2, 3, 4 ]),
    maText: new Map([
      [ 1, "@test-wrapper valid$wrapper" ],
      [ 2, "@test-wrapper invalid-name" ],
      [ 3, "@test-wrapper outsideHeader" ],
      [ 4, "@test-wrapper" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aSource, { nLineCode: 3, nLineDoc: 0 }
  );

  expect( "valid$wrapper()" ).toMatch( reWrapper );
  expect( "outsideHeader()" ).not.toMatch( reWrapper );
  expect( "invalid-name()" ).not.toMatch( reWrapper );
  expect( aReader.freCallWrapper({
    asnComment: new Set([ 1 ]),
    maText: new Map([[ 1, "@test-wrapper" ]])
  }, { nLineCode: 2, nLineDoc: 0 })).toBeNull();
});

// @proves s-pjx54j
/* {#it-jrff5w} */ test(
  "JavaScript wrapper declarations require exact syntax and header placement",
  () => {
    const aReader = fJavascript({
      ftCommentAt: ( aSource, nComment ) => [
        nComment, 0, aSource.maText.get( nComment )
      ]
    });
    const fWrapperFor = ( sText ) => aReader.freCallWrapper({
      asnComment: new Set([ 1 ]),
      maText: new Map([[ 1, sText ]])
    }, { nLineCode: 2, nLineDoc: 0 });

    expect( fWrapperFor( "  @test-wrapper wrapper$7  " )).not.toBeNull();
    expect( fWrapperFor( "@test-wrapper" )).toBeNull();
    expect( fWrapperFor( "@test-wrapper bad-name" )).toBeNull();
    expect( fWrapperFor( "@test-wrapper valid extra" )).toBeNull();
    expect( fWrapperFor( "@test-wrapperfoo ignored" )).toBeNull();

    const fWrapperAt = ( sText, nLine, aHeader ) => aReader.freCallWrapper({
      asnComment: new Set([ nLine ]),
      maText: new Map([[ nLine, sText ]])
    }, aHeader );
    expect( fWrapperAt(
      "@test-wrapper header", 1, { nLineCode: 2, nLineDoc: 1 }
    )).not.toBeNull();
    expect( fWrapperAt(
      "@test-wrapper before docs", 0, { nLineCode: 2, nLineDoc: 1 }
    )).toBeNull();
    expect( fWrapperAt(
      "@test-wrapper after code", 2, { nLineCode: 2, nLineDoc: 1 }
    )).toBeNull();
  }
);

// @proves s-pjx54j
/* {#it-ydgeyx} */ test( "JavaScript wrapper marker text accepts only a declared identifier", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aValidSource = {
    asnComment: new Set([ 1, 2, 3, 4, 5 ]),
    maText: new Map([
      [ 1, "  @test-wrapper my$wrapper  " ],
      [ 2, "@test-wrapper _wrapper7" ],
      [ 3, "@test-wrapper" ],
      [ 4, "@test-wrapper bad-name" ],
      [ 5, "@test-wrapperfoo ignored" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aValidSource, { nLineCode: 10, nLineDoc: 0 }
  );

  expect( "my$wrapper()" ).toMatch( reWrapper );
  expect( "_wrapper7 ( name )" ).toMatch( reWrapper );
  expect( "prefixmy$wrapper()" ).not.toMatch( reWrapper );
  expect( "bad-name()" ).not.toMatch( reWrapper );
  expect( "ignored()" ).not.toMatch( reWrapper );

  const aInvalidSource = {
    asnComment: new Set([ 1, 2, 3 ]),
    maText: new Map([
      [ 1, "@test-wrapper" ], [ 2, "@test-wrapper bad-name" ],
      [ 3, "@test-wrapperfoo ignored" ]
    ])
  };
  expect( aReader.freCallWrapper(
    aInvalidSource, { nLineCode: 10, nLineDoc: 0 }
  )).toBeNull();
});

// @proves s-pjx54j
/* {#it-fz4l61} */ test( "JavaScript wrapper calls use only unique declarations in the file header", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aSource = {
    asnComment: new Set([ 1, 2, 3, 4 ]),
    maText: new Map([
      [ 1, "@test-wrapper shared$wrapper" ],
      [ 2, "@test-wrapper shared$wrapper" ],
      [ 3, "@test-wrapper test" ],
      [ 4, "@test-wrapper outsideHeader" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aSource, { nLineCode: 4, nLineDoc: 1 }
  );

  expect( "shared$wrapper()" ).toMatch( reWrapper );
  expect( "test()" ).toMatch( reWrapper );
  expect( "outsideHeader()" ).not.toMatch( reWrapper );
});

// @proves s-pjx54j
/* {#it-ijpcn7} */ test( "JavaScript wrappers may use built-in call names", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aSource = {
    asnComment: new Set([ 1, 2, 3 ]),
    maText: new Map([
      [ 1, "@test-wrapper describe" ],
      [ 2, "@test-wrapper test" ],
      [ 3, "@test-wrapper it" ]
    ])
  };
  const reWrapper = aReader.freCallWrapper(
    aSource, { nLineCode: 4, nLineDoc: 0 }
  );

  expect( "describe()" ).toMatch( reWrapper );
  expect( "test()" ).toMatch( reWrapper );
  expect( "it()" ).toMatch( reWrapper );
});

// @proves s-pjx54j
/* {#it-cevpbb} */ test( "JavaScript wrapper declaration parser accepts only valid identifiers", () => {
  const aReader = fJavascript({
    ftCommentAt: ( aSource, nComment ) => [
      nComment, 0, aSource.maText.get( nComment )
    ]
  });
  const aSource = ( sText ) => ({
    asnComment: new Set([ 1 ]), maText: new Map([[ 1, sText ]])
  });

  const reWrapper = aReader.freCallWrapper(
    aSource( "@test-wrapper wrapper$7" ),
    { nLineCode: 2, nLineDoc: 0 }
  );
  expect( "wrapper$7()" ).toMatch( reWrapper );
  expect( "prefixwrapper$7()" ).not.toMatch( reWrapper );
  expect( aReader.freCallWrapper(
    aSource( "@test-wrapper bad-name" ),
    { nLineCode: 2, nLineDoc: 0 }
  )).toBeNull();
});
