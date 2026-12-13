"use strict";

const { faEntryBad } = require( "../scripts/spec-map-observations.js" );

// @proves s-99gqqj
/* {#ut-u4gkzg} */ test( "a malformed observation report line includes its location, heading words, and reason", () => {
  const aEntry = {
    sPath: "observations.md",
    nLine: 7,
    sHeading: "{#o-abc123} A malformed observation heading",
    sReason: "empty title"
  };
  const fsWords = jest.fn(() => "Malformed observation heading");

  expect( faEntryBad( aEntry, { fsWords })).toEqual({
    ...aEntry,
    sLine: "observations.md:7  Malformed observation heading  (empty title)"
  });
  expect( fsWords ).toHaveBeenCalledWith( aEntry.sHeading );
  expect( aEntry ).toEqual({
    sPath: "observations.md",
    nLine: 7,
    sHeading: "{#o-abc123} A malformed observation heading",
    sReason: "empty title"
  });
});
