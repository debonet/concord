"use strict";

const { faReplaceForEdit, fsTextReplaced } = require(
  "../scripts/specification-remapping.js"
);

// @proves s-jp7h01
/* {#ut-45d6r2} */ test( "replacement edit records preserve source offset and replacement text", () => {
  const aEdit = {
    aMarker: { nOffset: 6, sToken: "beta" },
    sToken: "B"
  };
  expect( faReplaceForEdit( aEdit )).toEqual({
    nOffset: 6, nLength: 4, sText: "B"
  });
});

// @proves s-m1i1rs
/* {#ut-7f3n1q} */ test( "applies source replacements without requiring any edits", () => {
  expect( fsTextReplaced( "alpha beta gamma", [
    { nOffset: 6, nLength: 4, sText: "B" },
    { nOffset: 0, nLength: 5, sText: "A" }
  ])).toBe( "A B gamma" );
  expect( fsTextReplaced( "unchanged", [])).toBe( "unchanged" );
});
