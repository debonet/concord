"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { fbLineInHeader } = faTestSourceParser({});

// @proves s-bnkk62
/* {#ut-jym5fv} */ test( "classifies only lines before code and at or after the header start as file-level", () => {
  const aHeader = { nLineDoc: 2, nLineCode: 5 };

  expect( fbLineInHeader( aHeader, 1 )).toBe( false );
  expect( fbLineInHeader( aHeader, 2 )).toBe( true );
  expect( fbLineInHeader( aHeader, 4 )).toBe( true );
  expect( fbLineInHeader( aHeader, 5 )).toBe( false );
});
