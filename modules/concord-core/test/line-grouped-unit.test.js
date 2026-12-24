"use strict";

const { fvsLineGrouped } = require( "../../../test/diagnostic-test-api.js" );



// @proves s-trjdbr
/* {#ut-fsz3da} */ test( "emits one heading for each consecutive spec area", () => {
  const vaEntry = [
    { sPath: "specs/a.md", sText: "first" },
    { sPath: "specs/a.md", sText: "second" },
    { sPath: "specs/b.md", sText: "third" },
    { sPath: "specs/a.md", sText: "fourth" }
  ];

  expect( fvsLineGrouped( vaEntry, ( aEntry ) => [ aEntry.sText ] )).toEqual([
    "specs/a.md", "first", "second",
    "specs/b.md", "third",
    "specs/a.md", "fourth"
  ]);
  expect( fvsLineGrouped( [], () => [] )).toEqual([]);
});