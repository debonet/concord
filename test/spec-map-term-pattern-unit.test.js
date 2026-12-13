"use strict";

const { freForTerm } = require( "../scripts/spec-map-index.js" );

// @proves s-ly5nn3
/* {#ut-47rtnw} */ test( "term matching handles case, one optional plural, Unicode boundaries, and punctuation", () => {
  const reWidget = freForTerm( "Widget" );
  expect( reWidget.test( "widget" )).toBe( true );
  expect( reWidget.test( "WIDGETS" )).toBe( true );
  expect( reWidget.test( "widgeting" )).toBe( false );
  expect( reWidget.test( "xWidget" )).toBe( false );
  expect( reWidget.test( "Widget2" )).toBe( false );
  expect( reWidget.test( "Widgeté" )).toBe( false );
  expect( reWidget.test( "Widgetss" )).toBe( false );

  const reCPlusPlus = freForTerm( "C++" );
  expect( reCPlusPlus.test( "C++" )).toBe( true );
  expect( reCPlusPlus.test( "c++s" )).toBe( true );
  expect( reCPlusPlus.test( "xC++" )).toBe( false );
  expect( reCPlusPlus.test( "C++2" )).toBe( false );
});
