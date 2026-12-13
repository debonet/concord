"use strict";

const { fabSatisfiedForMarker } = require( "../scripts/spec-map-index.js" );

// @proves s-3k6zj0
// @proves s-6p2zp4
// @proves s-gg0pvt
// @proves s-1yuomz
// @proves s-i21z0t
/* {#ut-8celul} */ test( "satisfies proven statements and roots only through satisfied conclusions", () => {
  const aProved = { sType: "s", sId: "s-proved" };
  const aOwn = { sType: "m", sId: "m-own" };
  const aNestedRoot = { sType: "s", sId: "s-nested" };
  const aRoot = { sType: "m", sId: "m-root" };
  const aUnsatisfied = { sType: "s", sId: "s-unproved" };
  const avaConclusionForRoot = new Map([
    [ aRoot, [ aProved, aOwn, aNestedRoot ] ],
    [ aNestedRoot, [ aProved ] ]
  ]);
  const fbSatisfied = fabSatisfiedForMarker(
    avaConclusionForRoot,
    new Set([ "s-proved" ]),
    new Set([ aOwn ])
  );

  expect( fbSatisfied( aProved )).toBe( true );
  expect( fbSatisfied( aOwn )).toBe( true );
  expect( fbSatisfied( aNestedRoot )).toBe( true );
  expect( fbSatisfied( aRoot )).toBe( true );
  expect( fbSatisfied( aUnsatisfied )).toBe( false );
  expect( fbSatisfied( aRoot )).toBe( true );
});
