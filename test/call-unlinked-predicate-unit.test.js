"use strict";

const { faUnlinkedForCalls, fbCallUnlinked } = require(
  "../scripts/test-proof-resolution.js"
);

// @proves s-7b920d
/* {#ut-qttocm} */ test( "a call is unlinked only when no proof or backed guard applies", () => {
  expect( fbCallUnlinked({ vaStmt: [], vaStmtGuard: [] })).toBe( true );
  expect( fbCallUnlinked({ vaStmt: [{ sId: "s-linked" }], vaStmtGuard: [] }))
    .toBe( false );
  expect( fbCallUnlinked({ vaStmt: [], vaStmtGuard: [{ sId: "s-guarded" }] }))
    .toBe( false );
  expect( fbCallUnlinked({
    vaStmt: [{ sId: "s-linked" }], vaStmtGuard: [{ sId: "s-guarded" }]
  })).toBe( false );
});

// @proves s-7b920d
/* {#ut-7kq2s4} */ test( "counts unlinked calls and sorts per-file counts", () => {
  expect( faUnlinkedForCalls([
    { sPath: "test/b.test.js", vaStmt: [], vaStmtGuard: [] },
    { sPath: "test/a.test.js", vaStmt: [], vaStmtGuard: [] },
    { sPath: "test/a.test.js", vaStmt: [{ sId: "s-a" }], vaStmtGuard: [] },
    { sPath: "test/c.test.js", vaStmt: [], vaStmtGuard: [{ sId: "s-g" }] }
  ])).toEqual({
    cTestRead: 4,
    cUnlinked: 2,
    vaUnlinkedFile: [
      { sPath: "test/a.test.js", c: 1 },
      { sPath: "test/b.test.js", c: 1 }
    ]
  });
});
