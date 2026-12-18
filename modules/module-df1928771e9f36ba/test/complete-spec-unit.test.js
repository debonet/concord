"use strict";

const { fbCompleteSpec } = require(
  "../scripts/specification-analysis.js"
);

// @spec modules/module-df1928771e9f36ba/specs/specification-analysis.md
// @proves s-3d9e99
/* {#ut-7p9k2q} */ test( "completion requires a complete specification at the exact path", () => {
  const aModel = {
    vaSpecParsed: [
      { sPath: "specs/complete.md", bComplete: true },
      { sPath: "specs/incomplete.md", bComplete: false }
    ]
  };

  expect( fbCompleteSpec( aModel, "specs/complete.md" )).toBe( true );
  expect( fbCompleteSpec( aModel, "specs/incomplete.md" )).toBe( false );
  expect( fbCompleteSpec( aModel, "specs/missing.md" )).toBe( false );
});
