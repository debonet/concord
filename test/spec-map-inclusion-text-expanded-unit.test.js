"use strict";

const { ffsTextIncluded } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map.md
// @proves s-dglucu
// @proves s-fc4ubx
// @proves s-qln1ta
/* {#ut-zg0ivf} */ test( "included text resolves recursively before normalization", () => {
  const sRootRef = "{s-?root1}";
  const sMiddleRef = "{s-?leaf1}";
  const aLeaf = { sTextRaw: "Leaf   statement" };
  const aMiddle = { sTextRaw: "Middle " + sMiddleRef };
  const aRoot = {
    sTextRaw: "Root " + sRootRef + " and {s-missing}"
  };
  const vaInclusion = [
    {
      aMarker: aRoot,
      aTarget: aMiddle,
      nRel: 5,
      sWritten: sRootRef,
      sReason: null
    },
    {
      aMarker: aMiddle,
      aTarget: aLeaf,
      nRel: 7,
      sWritten: sMiddleRef,
      sReason: null
    },
    {
      aMarker: aRoot,
      aTarget: null,
      nRel: 20,
      sWritten: "{s-missing}",
      sReason: "no target"
    }
  ];

  expect( ffsTextIncluded( vaInclusion )( aRoot )).toBe(
    "Root Middle Leaf statement and {s-missing}"
  );

  const vaResolvedById = vaInclusion.map(( aInclusion ) => (
    aInclusion.sWritten === sRootRef
      ? { ...aInclusion, sWritten: "{s-root01}" }
      : aInclusion.sWritten === sMiddleRef
        ? { ...aInclusion, sWritten: "{s-leaf01}" }
        : aInclusion
  ));
  expect( ffsTextIncluded( vaResolvedById )( aRoot )).toBe(
    "Root Middle Leaf statement and {s-missing}"
  );
});
