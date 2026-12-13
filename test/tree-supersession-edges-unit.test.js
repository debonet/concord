"use strict";

const { fAddSupersessionEdges } = require( "../scripts/tree.js" );

// @proves s-9eh7mg
/* {#ut-atosey} */ test( "adds each direct supersession as a located motive edge", () => {
  const aFirst = { sOld: "m-old", sNew: "m-current", aOld: {
    sPath: "intent/old.md", nLine: 4
  }};
  const aSecond = { sOld: "m-current", sNew: "m-next", aOld: {
    sPath: "intent/current.md", nLine: 9
  }};
  const vaEdge = [];

  fAddSupersessionEdges(
    { vaSupersession: [ aFirst, aSecond ]},
    ( ...vaArgument ) => vaEdge.push( vaArgument )
  );

  expect( vaEdge ).toEqual([
    [ "m:m-old", "m:m-current", "superseded by", {
      sPath: "intent/old.md", nLine: 4
    }],
    [ "m:m-current", "m:m-next", "superseded by", {
      sPath: "intent/current.md", nLine: 9
    }]
  ]);
  expect(() => fAddSupersessionEdges(
    { vaSupersession: [] }, () => { throw new Error( "unexpected edge" ); }
  )).not.toThrow();
});
