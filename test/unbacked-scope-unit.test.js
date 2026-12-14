"use strict";

const { fvaUnbackedForSpec } = require(
  "../scripts/statement-finding-analysis.js"
);

// @proves s-c3fd10
/* {#ut-rt6h54} */ test( "keeps only unbacked guards for the selected spec", () => {
  const aSelected = { sPath: "specs/selected.md" };
  const aOther = { sPath: "specs/other.md" };
  const aSelectedGuard = { aStmt: aSelected, sId: "s-selected" };
  const aOtherGuard = { aStmt: aOther, sId: "s-other" };
  const vaGuard = [ aSelectedGuard, aOtherGuard ];

  expect( fvaUnbackedForSpec( vaGuard, aSelected.sPath ))
    .toEqual([ aSelectedGuard ]);
  expect( vaGuard ).toEqual([ aSelectedGuard, aOtherGuard ]);
  expect( fvaUnbackedForSpec( vaGuard, aSelected.sPath ))
    .toEqual([ aSelectedGuard ]);
});
