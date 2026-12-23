"use strict";

const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { fsKindForTarget } = require(
  "../scripts/artifact-target-syntax.js"
);

// @spec modules/concord-core/specs/artifact-reference-syntax.md
// @proves s-68e3b2
/* {#ut-p0bkvd} */ test( "reference syntax delegates target classification to its provider", () => {
  expect( aReferenceSyntax.fsKindForTarget ).toBe( fsKindForTarget );
  expect( aReferenceSyntax.fsKindForTarget( "s-abc123" )).toBe( "id" );
  expect( aReferenceSyntax.fsKindForTarget( "../outside" )).toBeNull();
});

// @spec modules/concord-core/specs/artifact-reference-syntax.md
// @proves s-1f7d93
/* {#ut-6j8p2z} */ test( "reference syntax exports the complete named helper surface", () => {
  expect( Object.keys( aReferenceSyntax ).sort()).toEqual([
    "asNameForType", "faRefParsed", "faTokenAt", "fsGroup", "fsKindForTarget",
    "fsOnType", "fsTypeLine", "fvnMarkerForText", "reIdPartWell",
    "reInclusionId", "reInclusionOpen", "reInclusionToken", "reMarkerOpen",
    "reMarkerToken", "rePartLabel", "reRefId", "reRefLabel",
    "reStableLineId", "reTargetCollection", "reTargetId", "reTargetPath",
    "reTargetSlug", "sTypeLine", "sTypeRoot", "sTypeTargeted"
  ]);
});
