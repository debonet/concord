"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);
const { fsCodeNormal } = require( "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js" );
const { fsNormal } = require( "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-normalization.js" );
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);
const {
  aFormImplements, aFormTestedBy, aFormChecks
} = require( "../../module-df1928771e9f36ba/project-index/scripts/implementation-directive-syntax.js" );
const { aFormLink, aFormGuard } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/test-directive-syntax.js"
);

const fRegexesFor = ( aForm, sPrefix ) => ({
  [ sPrefix + "Text" ]: aForm.reText,
  [ sPrefix + "Line" ]: aForm.reLine,
  [ sPrefix + "Loose" ]: aForm.reLoose
});
const { fsNormalForFile } = faCreateLanguageRegistry({
  fsNormal, fsCodeNormal, fvnLineStart, fnLineAt,
  fsPosix: ( sPath ) => sPath.replace( /\\/g, "/" ),
  ftCommentAt: () => [],
  fvaCallForRe: () => [],
  fvaFollowsForCommentReader: () => [],
  ...fRegexesFor( aFormImplements, "reImplements" ),
  ...fRegexesFor( aFormTestedBy, "reTestedBy" ),
  ...fRegexesFor( aFormChecks, "reChecks" ),
  reProvesText: aFormLink.reText,
  reProvesLine: aFormLink.reLine,
  reProvesLoose: aFormLink.reLoose,
  reGuardsText: aFormGuard.reText,
  reGuardsLine: aFormGuard.reLine,
  reGuardsLoose: aFormGuard.reLoose
});

// @proves s-zcb6gq
// @proves s-3bftr3
// @proves s-1a9ecj
// @proves s-88af36
/* {#it-t86z0d} */ test( "normalizes checked source by language and preserves literal contents", () => {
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
