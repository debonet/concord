"use strict";

const { faIncomplete } = require( "../scripts/spec-map-index.js" );

// @proves s-u2lhta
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
