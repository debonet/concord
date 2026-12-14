"use strict";

const {
  faOwnership, fvaRemovableForTest
} = require( "../scripts/test-owner-analysis.js" );

// @proves s-s7wgz7
// @proves s-n7deu7
// @proves s-85c4a1
/* {#ut-sd0hey} */ test( "reports explicit owner lines removable only for fully proof-owned tests", () => {
  const vaOwner = [
    { nLine: 1, sText: "// @spec specs/file.md", sPlace: "file" },
    { nLine: 4, sText: "// @spec specs/block.md", sPlace: "block" },
    { nLine: 8, sText: "// @spec specs/misplaced.md", sPlace: "misplaced" }
  ];

  expect( faOwnership([{
    sPath: "test/example.test.js", bFull: false, vaOwner
  }], new Set() ).vaRemovable).toEqual([]);
  expect( faOwnership([{
    sPath: "test/example.test.js", bFull: true, vaOwner
  }], new Set() ).vaRemovable).toEqual([
    { sPath: "test/example.test.js", nLine: 1, sText: "// @spec specs/file.md" },
    { sPath: "test/example.test.js", nLine: 4, sText: "// @spec specs/block.md" }
  ]);
});

// @proves s-s7wgz7
// @proves s-n7deu7
/* {#ut-etmemv} */ test( "selects only removable owners from a full test unit", () => {
  const aTest = {
    sPath: "test/example.test.js",
    bFull: true,
    vaOwner: [
      { nLine: 2, sText: "// @spec specs/first.md", sPlace: "file" },
      { nLine: 4, sText: "// @spec specs/second.md", sPlace: "misplaced" }
    ]
  };

  expect( fvaRemovableForTest( aTest )).toEqual([
    {
      sPath: "test/example.test.js",
      nLine: 2,
      sText: "// @spec specs/first.md"
    }
  ]);
});
