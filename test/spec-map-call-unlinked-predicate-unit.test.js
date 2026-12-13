"use strict";

const { fbCallUnlinked } = require( "../scripts/spec-map-index.js" );

// @proves s-tvuwev
// @proves s-zvzlp8
// @proves s-8usccv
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
