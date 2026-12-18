"use strict";

const { fsWhyForCheck } = require( "../../../test/query-test-api.js" );

// @proves s-g8h2jz
/* {#ut-85oamb} */ test( "states the reason and date of the pass invalidated by the last reset", () => {
  const faRecord = ( sReason ) => [
    { sVerdict: "pass", sDate: "2026-12-01" },
    { sVerdict: "reset", sReason }
  ];

  expect( fsWhyForCheck({ vaRecord: faRecord( "reworded" ) }))
    .toBe( "Reworded since its pass on 2026-12-01." );
  expect( fsWhyForCheck({ vaRecord: faRecord( "code" ) }))
    .toBe( "The code it checks changed since its pass on 2026-12-01." );
  expect( fsWhyForCheck({ vaRecord: [] })).toBe( "" );
});
