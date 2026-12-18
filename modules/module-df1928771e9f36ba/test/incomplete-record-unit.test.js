"use strict";

const { faIncomplete } = require(
  "../scripts/specification-analysis.js"
);

// @spec specs/artifact-model.md
// @spec modules/module-df1928771e9f36ba/specs/specification-analysis.md
// @proves s-u2lhta
// @proves s-8q4m2v
/* {#ut-5ty0oh} */ test( "incompleteness records retain the path, line, and rendered finding", () => {
  expect( faIncomplete( "specs/example.md", 8, "placeholder: Example rule" ))
    .toEqual({
      sPath: "specs/example.md",
      nLine: 8,
      sLine: "specs/example.md:8  placeholder: Example rule"
    });
  expect( faIncomplete( "test/example.test.js", 0, "" )).toEqual({
    sPath: "test/example.test.js",
    nLine: 0,
    sLine: "test/example.test.js:0  "
  });
});
