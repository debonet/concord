"use strict";

const { fsInstructions } = require( "../scripts/link-refine.js" );

// @spec modules/module-df1928771e9f36ba/specs/link-refinement.md
// @proves s-dll578
/* {#ut-m2t0c3} */ test( "link-refinement instructions distinguish invalid links and file boundaries", () => {
  const sInvalidLast = fsInstructions({
    sKind: "tested-by",
    sReason: "missing test unit"
  }, true );
  expect( sInvalidLast ).toContain( "Correct or remove this invalid @tested-by directive" );
  expect( sInvalidLast ).toContain( "run `next_command`; it runs `concord diagnostics` before requesting another candidate" );
  expect( sInvalidLast ).toContain( "do not mark it keep" );

  const sInvalidMore = fsInstructions({
    sKind: "tested-by",
    sReason: "missing test unit"
  }, false );
  expect( sInvalidMore ).toContain( "Correct its target or scope" );
  expect( sInvalidMore ).toContain( "remove it if the relationship is false" );
  expect( sInvalidMore ).toContain( "Do not mark it keep" );
  expect( sInvalidMore ).toContain( "Then run `next_command`" );

  const sValidLast = fsInstructions({
    sKind: "implements",
    sReason: null
  }, true );
  expect( sValidLast ).toContain( "This is the last open link in this file" );
  expect( sValidLast ).toContain( "one supported test-unit target" );
  expect( sValidLast ).toContain( "run `next_command`; it runs `concord diagnostics`" );

  const sValidMore = fsInstructions({
    sKind: "implements",
    sReason: null
  }, false );
  expect( sValidMore ).toContain( "Review the linked specification or interactive check" );
  expect( sValidMore ).toContain( "Narrow other valid links when evidence supports it" );
  expect( sValidMore ).toContain( "Do not guess a boundary" );
});
