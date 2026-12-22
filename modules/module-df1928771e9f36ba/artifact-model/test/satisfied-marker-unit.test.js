"use strict";

const { fabSatisfiedForMarker } = require( "../scripts/specification-roots.js" );

// @proves s-q2g7k8
// @proves s-6p2zp4
// @proves s-2vyccd
// @proves s-1yuomz
// @proves s-6bdfc8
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
