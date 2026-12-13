"use strict";

const { fsNormalForFile } = require( "../scripts/spec-map-index.js" );

// @proves s-g8r0ur
// @proves s-zcb6gq
// @proves s-3bftr3
// @proves s-wp3dpp
// @proves s-1a9ecj
/* {#ut-t86z0d} */ test( "normalizes checked source by language and preserves literal contents", () => {
  const sJs = "const a = \"two  spaces\"; // original comment\n  a ++;";
  expect( fsNormalForFile( "src/a.js", sJs ))
    .toBe( "const a=\"two  spaces\";a++;" );
  expect( fsNormalForFile(
    "src/a.js", "const a=\"two  spaces\"; // edited comment\na++;"
  )).toBe( fsNormalForFile( "src/a.js", sJs ));
  expect( fsNormalForFile(
    "src/a.js", "const a=\"three  spaces\";a++;"
  )).not.toBe( fsNormalForFile( "src/a.js", sJs ));

  expect( fsNormalForFile(
    "src/a.css", "a { color: \"two  spaces\"; /* hidden */ }"
  )).toBe( "a{color:\"two  spaces\";}" );
  expect( fsNormalForFile(
    "src/a.rs", "/// docs\nlet word = r##\"two  spaces\"##; // note\nword += 1;"
  )).toBe( "let word=r##\"two  spaces\"##;word+=1;" );
  expect( fsNormalForFile( "data/a.txt", " A  B \n C " )).toBe( "A B C" );
});
