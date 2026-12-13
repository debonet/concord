"use strict";

const { fvaGateEntry } = require( "../scripts/modularization.js" );

// @proves s-4988vs
// @proves s-7kswmf
/* {#ut-buohfz} */ test( "open modularization recommendations become refusing gate entries", () => {
  const aFirst = {
    id: "mod-0123456789abcdef",
    kind: "code-split",
    affected_paths: [ "src/one.js", "src/two.js" ]
  };
  const aSecond = {
    id: "mod-fedcba9876543210",
    kind: "specification-split",
    affected_paths: [ "specs/alpha.md" ]
  };
  const aFileSplit = {
    id: "mod-0123456789abcdee",
    kind: "test-file-split",
    affected_paths: [ "test/mixed.test.js" ]
  };

  expect( fvaGateEntry({ sProblem: null, vaOpen: [ aFirst, aSecond, aFileSplit ] }) ).toEqual([
    {
      sLine: "(45) mod-0123456789abcdef code-split: src/one.js, src/two.js; "
        + "review with concord modularize --next",
      bRefuses: true
    },
    {
      sLine: "(45) mod-fedcba9876543210 specification-split: specs/alpha.md; "
        + "review with concord modularize --next",
      bRefuses: true
    },
    {
      sLine: "(45) mod-0123456789abcdee test-file-split: test/mixed.test.js; "
        + "review with concord modularize --next",
      bRefuses: true
    }
  ]);
  expect( fvaGateEntry({ sProblem: null, vaOpen: [] }) ).toEqual([]);
  expect( fvaGateEntry({ sProblem: "invalid decision record", vaOpen: [ aFirst ] }) )
    .toEqual([{
      sLine: "(45) modularization decision records: invalid decision record",
      bRefuses: true
    }]);
});
