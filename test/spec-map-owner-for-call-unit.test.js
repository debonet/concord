"use strict";

const { fasOwnerForCall } = require( "../scripts/spec-map-index.js" );

// @proves s-op9bak
// @proves s-pslzjw
/* {#ut-aiymn5} */ test( "uses file owners unless the nearest enclosing block replaces them", () => {
  const aCall = { nStart: 10, nEnd: 20 };
  const aFileOwner = { sPlace: "file", sPathOwner: "specs/file.md" };

  expect( fasOwnerForCall({ vaOwner: [ aFileOwner ] }, aCall )).toEqual(
    new Set([ "specs/file.md" ])
  );

  const aOuter = {
    sPlace: "block", sPathOwner: "specs/outer.md",
    aCall: { nStart: 1, nEnd: 40 }
  };
  const aInner = {
    sPlace: "block", sPathOwner: "specs/inner.md",
    aCall: { nStart: 5, nEnd: 30 }
  };
  const aUnrelated = {
    sPlace: "block", sPathOwner: "specs/unrelated.md",
    aCall: { nStart: 25, nEnd: 50 }
  };
  expect( fasOwnerForCall({
    vaOwner: [ aFileOwner, aOuter, aInner, aUnrelated ]
  }, aCall )).toEqual( new Set([ "specs/inner.md" ]) );

  const aTie = {
    sPlace: "block", sPathOwner: "specs/second-inner.md",
    aCall: { nStart: 5, nEnd: 30 }
  };
  expect( fasOwnerForCall({ vaOwner: [ aOuter, aInner, aTie ] }, aCall ))
    .toEqual( new Set([ "specs/inner.md", "specs/second-inner.md" ]) );

  expect( fasOwnerForCall({
    vaOwner: [ aFileOwner, { ...aOuter, sPathOwner: null } ]
  }, aCall )).toEqual( new Set());
});
