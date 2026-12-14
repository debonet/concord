// @spec specs/artifact-model.md
"use strict";

const { fvaUnresolvedForTest } = require(
  "../scripts/test-owner-analysis.js"
);

// @proves s-98jxk4
/* {#ut-ncsnzw} */ test( "owner diagnostics classify malformed, missing and misplaced lines", () => {
  const aTest = {
    sPath: "test/owner.test.js",
    vaOwner: [
      {
        nLine: 2, sText: "// @spec", sPathOwner: null, sPlace: "file"
      },
      {
        nLine: 3, sText: "// @spec specs/missing.md",
        sPathOwner: "specs/missing.md", sPlace: "file"
      },
      {
        nLine: 4, sText: "// @spec specs/a.md",
        sPathOwner: "specs/a.md", sPlace: "misplaced"
      },
      {
        nLine: 5, sText: "// @spec specs/a.md",
        sPathOwner: "specs/a.md", sPlace: "file"
      }
    ]
  };

  expect( fvaUnresolvedForTest( aTest, new Set([ "specs/a.md" ]) ) )
    .toEqual([
    {
      sPath: "test/owner.test.js", nLine: 2,
      sText: "// @spec", sReason: "malformed"
    },
    {
      sPath: "test/owner.test.js", nLine: 3,
      sText: "// @spec specs/missing.md", sReason: "no such spec"
    },
    {
      sPath: "test/owner.test.js", nLine: 4,
      sText: "// @spec specs/a.md", sReason: "misplaced"
    }
  ]);
  expect( fvaUnresolvedForTest({ ...aTest, vaOwner: [] }, new Set() ))
    .toEqual([]);
});
