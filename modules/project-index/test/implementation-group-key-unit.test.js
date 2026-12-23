"use strict";

const {
  fsImplementationGroupKey
} = require( "../scripts/implementation-identity-index.js" );

// @proves s-bnd022
/* {#ut-9w8xq1} */ test( "implementation marker identity does not change source-scope grouping", () => {
  const aFirst = {
    sPathCode: "src/example.js",
    nRegionStart: 10,
    nRegionEnd: 35,
    nIndent: 2,
    bFileWide: false,
    sId: "s-first",
    sImplementationId: "im-first"
  };
  const aSameScope = {
    ...aFirst,
    sId: "s-second",
    sImplementationId: "im-second"
  };

  expect( fsImplementationGroupKey( aFirst )).toBe(
    fsImplementationGroupKey( aSameScope )
  );
  expect( fsImplementationGroupKey({
    ...aFirst, nRegionEnd: 36
  })).not.toBe( fsImplementationGroupKey( aFirst ));
});
