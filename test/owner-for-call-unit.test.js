"use strict";

const { fasOwnerForCall } = require( "../scripts/test-owner-analysis.js" );

const aCall = { sKind: "test", sName: "works", nStart: 10, nEnd: 20, nLine: 0 };
const aFileOwner = {
  sPlace: "file", sPathOwner: "specs/file.md", aCall: null
};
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
const aTie = {
  sPlace: "block", sPathOwner: "specs/second-inner.md",
  aCall: { nStart: 5, nEnd: 30 }
};
const aTest = ( vaOwner ) => ({ vaOwner });

// @proves s-op9bak
// @proves s-pslzjw
/* {#ut-aiymn5} */ test( "uses file owners unless the nearest enclosing block replaces them", () => {
  expect( fasOwnerForCall( aTest([ aFileOwner ]), aCall )).toEqual(
    new Set([ "specs/file.md" ])
  );
  expect( fasOwnerForCall(
    aTest([ aFileOwner, aOuter, aInner, aUnrelated ]), aCall
  )).toEqual(new Set([ "specs/inner.md" ]));
  expect( fasOwnerForCall(
    aTest([ aOuter, aInner, aTie ]), aCall
  )).toEqual(new Set([ "specs/inner.md", "specs/second-inner.md" ]));
  expect( fasOwnerForCall(
    aTest([ aFileOwner, { ...aOuter, sPathOwner: null } ]), aCall
  )).toEqual(new Set());
});
