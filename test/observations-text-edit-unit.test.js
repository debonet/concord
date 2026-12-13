"use strict";

const { fsTextEdited } = require(
  "../scripts/spec-map-observations-assignment.js"
);

// @proves s-q1vbs8
/* {#ut-w4x6qi} */ test( "text edits replace only their tokens regardless of source order", () => {
  const sBefore = "Before {#o-old001}, between, {#o-old002} after.\n";
  const sOldA = "{#o-old001}";
  const sOldB = "{#o-old002}";
  const vaEdit = [
    {
      aEntry: {
        nOffset: sBefore.indexOf( sOldB ),
        sToken: sOldB
      },
      sToken: "{#o-new002}"
    },
    {
      aEntry: {
        nOffset: sBefore.indexOf( sOldA ),
        sToken: sOldA
      },
      sToken: "{#o-new001}"
    }
  ];

  expect( fsTextEdited( sBefore, vaEdit ))
    .toBe( "Before {#o-new001}, between, {#o-new002} after.\n" );
});
