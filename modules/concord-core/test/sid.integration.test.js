"use strict";

const { afsQueryForFlag } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-6gfnun
// @proves s-f4i8dl
/* {#it-ullync} */ test( "--sid query dispatch formats a specification marker", () => {
  const aStmt = {
    sPath: "specs/query.md", nLine: 8, sId: "s-query1",
    sText: "The query reports linked evidence.", sType: "s"
  };
  const aModel = {
    vaLink: [], vaGuard: [], aLines: { vaCodeRef: [] }
  };

  expect( afsQueryForFlag[ "--sid" ]( aModel, aStmt )).toBe([
    "specs/query.md:8  s-query1  The query reports linked evidence.",
    "no link names s-query1",
    ""
  ].join( "\n" ));
});
