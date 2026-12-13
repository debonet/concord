"use strict";

const { faOwnership, fvsTermForText } = require(
  "../scripts/spec-map-index.js"
);
const { fvsSectionOwner } = require( "./spec-map-report-api.js" );

// @proves s-98jxk4
// @proves s-3pkw1n
// @proves s-n7deu7
/* {#ut-ptnc29} */ test( "classifies missing, unresolved and removable test owners", () => {
  const vaTest = [
    { sPath: "test/no-owner.test.js", bFull: false, vaOwner: [] },
    {
      sPath: "test/malformed-owner.test.js", bFull: false,
      vaOwner: [{
        nLine: 2, sText: "// @spec", sPlace: "file", sPathOwner: null
      }]
    },
    {
      sPath: "test/missing-owner.test.js", bFull: false,
      vaOwner: [{
        nLine: 3, sText: "// @spec specs/missing.md", sPlace: "file",
        sPathOwner: "specs/missing.md"
      }]
    },
    {
      sPath: "test/proof-owned.test.js", bFull: true,
      vaOwner: [
        {
          nLine: 1, sText: "// @spec specs/a.md", sPlace: "file",
          sPathOwner: "specs/a.md"
        },
        {
          nLine: 4, sText: "// @spec specs/a.md", sPlace: "misplaced",
          sPathOwner: "specs/a.md"
        }
      ]
    }
  ];

  expect( faOwnership( vaTest, new Set([ "specs/a.md" ]) )).toEqual({
    vsPathNoOwner: [ "test/no-owner.test.js" ],
    vaUnresolved: [
      {
        sPath: "test/malformed-owner.test.js", nLine: 2,
        sText: "// @spec", sReason: "malformed"
      },
      {
        sPath: "test/missing-owner.test.js", nLine: 3,
        sText: "// @spec specs/missing.md", sReason: "no such spec"
      },
      {
        sPath: "test/proof-owned.test.js", nLine: 4,
        sText: "// @spec specs/a.md", sReason: "misplaced"
      }
    ],
    vaRemovable: [{
      sPath: "test/proof-owned.test.js", nLine: 1,
      sText: "// @spec specs/a.md"
    }]
  });
});

// @proves s-ihqgan
/* {#ut-9uda3q} */ test( "extracts unique quoted terms of the minimum length", () => {
  expect( fvsTermForText(
    "Use `alpha` and `beta`; say \"alpha\" and \"gamma\"; ignore `xy`."
  )).toEqual([ "alpha", "beta", "gamma" ]);
});

// @proves s-3pkw1n
/* {#ut-a2r5yt} */ test( "renders missing and unresolved test ownership lists", () => {
  expect( fvsSectionOwner({
    vsPathNoOwner: [ "test/no-owner.test.js" ],
    vaUnresolved: [
      {
        sPath: "test/malformed-owner.test.js", nLine: 2,
        sText: "// @spec", sReason: "malformed"
      },
      {
        sPath: "test/missing-owner.test.js", nLine: 3,
        sText: "// @spec specs/missing.md", sReason: "no such spec"
      }
    ]
  })).toEqual([
    "test files with no owner line (1):\n  test/no-owner.test.js",
    "owner lines that do not resolve (2):\n"
      + "  test/malformed-owner.test.js:2  // @spec  (malformed)\n"
      + "  test/missing-owner.test.js:3  // @spec specs/missing.md  (no such spec)"
  ]);

  expect( fvsSectionOwner({ vsPathNoOwner: [], vaUnresolved: [] })).toEqual([
    "test files with no owner line (0):",
    "owner lines that do not resolve (0):"
  ]);
});
