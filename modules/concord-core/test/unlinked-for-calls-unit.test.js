"use strict";

const { faUnlinkedForCalls } = require(
  "../../project-index/scripts/test-proof-resolution.js"
);
const { fbInScope } = require( "../scripts/path-scope.js" );
const { fasPathNaming } = require(
  "../scripts/test-owner-path-analysis.js"
);

// @proves s-7b920d
// @proves s-4a03d8
// @proves s-2ca1f7
/* {#it-pltdm9} */ test( "counts unlinked calls by file and scopes counts to an owning spec", () => {
  const sPathSpec = "specs/a.md";
  const vaTestParsed = [
    {
      sPath: "test/a.test.js",
      vaOwner: [{ sPathOwner: sPathSpec }]
    },
    {
      sPath: "test/b.test.js",
      vaOwner: [{ sPathOwner: "specs/b.md" }]
    }
  ];
  const asPathScope = fasPathNaming( vaTestParsed, sPathSpec );
  expect( asPathScope ).toEqual(new Set([ "test/a.test.js" ]));

  const aCall = ( sPath, vaStmt = [], vaStmtGuard = []) => ({
    sPath, vaStmt, vaStmtGuard
  });
  const vaCall = [
    aCall( "test/a.test.js" ),
    aCall( "test/a.test.js", [], [{ sId: "s-guarded" }]),
    aCall( "test/a.test.js", [{ sId: "s-linked" }]),
    aCall( "test/b.test.js" )
  ];
  const vaScoped = vaCall.filter(( aEntry ) => (
    fbInScope( asPathScope, aEntry )
  ));

  expect( faUnlinkedForCalls( vaCall )).toEqual({
    cTestRead: 4,
    cUnlinked: 2,
    vaUnlinkedFile: [
      { sPath: "test/a.test.js", c: 1 },
      { sPath: "test/b.test.js", c: 1 }
    ]
  });
  expect( faUnlinkedForCalls( vaScoped )).toEqual({
    cTestRead: 3,
    cUnlinked: 1,
    vaUnlinkedFile: [{ sPath: "test/a.test.js", c: 1 }]
  });
  expect( fbInScope( null, vaCall[ 3 ])).toBe( true );
});
