"use strict";

const { fvaRemovableForTest } = require( "../scripts/spec-map-index.js" );

// @proves s-s7wgz7
// @proves s-n7deu7
/* {#ut-sd0hey} */ test( "reports explicit owner lines removable only for fully proof-owned tests", () => {
  const vaOwner = [
    { nLine: 1, sText: "// @spec specs/file.md", sPlace: "file" },
    { nLine: 4, sText: "// @spec specs/block.md", sPlace: "block" },
    { nLine: 8, sText: "// @spec specs/misplaced.md", sPlace: "misplaced" }
  ];

  expect( fvaRemovableForTest({
    sPath: "test/example.test.js", bFull: false, vaOwner
  })).toEqual([]);
  expect( fvaRemovableForTest({
    sPath: "test/example.test.js", bFull: true, vaOwner
  })).toEqual([
    { sPath: "test/example.test.js", nLine: 1, sText: "// @spec specs/file.md" },
    { sPath: "test/example.test.js", nLine: 4, sText: "// @spec specs/block.md" }
  ]);
});
