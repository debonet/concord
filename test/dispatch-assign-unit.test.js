"use strict";

const { fzMain } = require( "../scripts/remap.js" );
const { fzMain: fzConcord } = require( "../scripts/concord.js" );

// @proves s-kfjm7a
/* {#ut-z5kbr4} */ test( "the removed map command is rejected while remap keeps its migration option", () => {
  const aReader = {};
  const fzAssign = jest.fn(() => 23 );
  const nExit = fzMain(
    [ "--migrate-implementation-identities" ], "/project", jest.fn(), jest.fn(),
    {
      faContextModel: () => ({ sProblem: null, reader: aReader }),
      fzAssign
    }
  );
  expect( nExit ).toBe( 23 );
  expect( fzAssign ).toHaveBeenCalledWith( aReader, expect.any( Function ), true );
});

// @proves s-9f3pi6
// @proves s-39o0xv
/* {#ut-8lvasx} */ test( "the old executable and option forms are unknown utilities", () => {
  [ "spec-map", "--hash", "--sid", "--gate", "--validate",
    "--assign", "--clear-cache", "--cache-checksum", "--split-parts"
  ].forEach(( sArg ) => {
    let sErr = "";
    expect( fzConcord(
      [ sArg ], "/project", () => {}, ( sText ) => { sErr += sText; }
    )).toBe( 2 );
    expect( sErr ).toContain( "usage: concord <utility>" );
  });
});
