"use strict";

const { ffsTextIncluded } = require(
  "../scripts/specification-inclusion-expansion.js"
);

// @spec modules/module-df1928771e9f36ba/specs/specification-inclusion-expansion.md
// @proves s-m9w2vx
// @proves s-b4q8zt
/* {#ut-oj138c} */ test( "expands valid inclusion edges from deepest text", () => {
  const aParent = { sTextRaw: "Parent   text." };
  const aChild = { sTextRaw: "Prefix {s-parent} suffix." };
  const aGrandchild = { sTextRaw: "Wrap {s-child} ending." };
  const fsText = ffsTextIncluded([
    { sReason: null, aMarker: aChild, aTarget: aParent,
      nRel: 7, sWritten: "{s-parent}" },
    { sReason: null, aMarker: aGrandchild, aTarget: aChild,
      nRel: 5, sWritten: "{s-child}" }
  ]);

  expect( fsText( aChild )).toBe( "Prefix Parent text. suffix." );
  expect( fsText( aGrandchild )).toBe(
    "Wrap Prefix Parent text. suffix. ending."
  );

  const sTwoEdges = "Left {s-first} middle {s-second} right.";
  const aTwoEdges = { sTextRaw: sTwoEdges };
  const aFirst = { sTextRaw: "first   included." };
  const aSecond = { sTextRaw: "second included." };
  const fsTextTwoEdges = ffsTextIncluded([
    {
      sReason: null, aMarker: aTwoEdges, aTarget: aFirst,
      nRel: sTwoEdges.indexOf( "{s-first}" ), sWritten: "{s-first}"
    },
    {
      sReason: null, aMarker: aTwoEdges, aTarget: aSecond,
      nRel: sTwoEdges.indexOf( "{s-second}" ), sWritten: "{s-second}"
    }
  ]);
  expect( fsTextTwoEdges( aTwoEdges )).toBe(
    "Left first included. middle second included. right."
  );
});
