// @spec specs/artifact-model.md
"use strict";
const assert = require( "assert" );
const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });
const fvsReasonForMarker = ( sType, sSurface, bIncluded = false ) => {
  const sInclusion = bIncluded ? " {s-target1}" : "";
  return faParseSpec({
    sPath: "specs/surface.md",
    sText: `{#${sType}-abc123${sSurface === null ? "" : ` surface=${sSurface}`}}`
      + `${sInclusion} statement text\n`
  }).vaMarker[ 0 ].vsReasonAttr;
};

// @proves s-s0x8ie
// @proves s-ni7ark
// @proves s-xo5d9n
/* {#ut-zqy7fu} */ test( "accepts only one valid surface label on an included statement", () => {
  assert.deepStrictEqual( fvsReasonForMarker( "s", null ), [] );
  assert.strictEqual(
    fvsReasonForMarker( "p", "browser" )[ 0 ],
    "surface flag on a line of type pointer (p)"
  );
  assert.strictEqual(
    fvsReasonForMarker( "s", "" )[ 0 ],
    "surface flag with an empty label"
  );
  assert.strictEqual(
    fvsReasonForMarker( "s", "browser,cli" )[ 0 ],
    "surface flag with more than one label"
  );
  assert.strictEqual(
    fvsReasonForMarker( "s", "Browser_1" )[ 0 ],
    "surface flag with a label in another form"
  );
  assert.deepStrictEqual(
    fvsReasonForMarker( "s", "browser-2", true ), []
  );
  assert.strictEqual(
    fvsReasonForMarker( "s", "browser" )[ 0 ],
    "surface flag on a statement with no inclusion"
  );
});
