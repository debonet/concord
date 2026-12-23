"use strict";

const { faParser } = require( "../../modules/artifact-model/scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../../modules/artifact-model/scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../../modules/artifact-model/scripts/artifact-reference-syntax.js" );
const { fsHashForText } = require( "../../modules/artifact-model/scripts/artifact-text-identity.js" );

const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

const faAt = ( sText, sKind = "paragraph" ) => {
  const sSection = sKind === "heading" ? "## " + sText : sText;
  return faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\n" + ( sKind === "heading"
      ? sSection : "## Purpose\n\n" + sSection )
  }).vaMarker[ 0 ];
};

// @proves s-m176ue
// @proves s-gry2es
// @proves s-8p4n1c
// @proves s-yyli5x
// @proves s-k4mfcb
// @proves s-wrizbl
// @proves s-6dpng1
// @proves s-m3nvmc
// @proves s-hqr5tm
// @proves s-j52fzc
// @proves s-ni7ark
// @proves s-xo5d9n
// @proves s-ixasv4
// @proves s-r1opde
// @proves s-8ej89k
// @proves s-vwf1wr
// @proves s-y1fknl
/* {#it-cjykli} */ test( "maps marker metadata, validation and inclusion fields without hashing metadata", () => {
  const aPlain = faAt( "{#s-aaaaaa} alpha beta" );
  const aRooted = faAt( "{#s-aaaaaa <m-bbbbbb} alpha beta" );
  const aProbe = faAt( "{#s-aaaaaa probe} alpha beta" );
  const aUnimplemented = faAt(
    "{#s-aaaaaa not-yet-implemented} alpha beta"
  );
  expect( aRooted.sHash ).toBe( aPlain.sHash );
  expect( aProbe.sHash ).toBe( aPlain.sHash );
  expect( aUnimplemented.sHash ).toBe( aPlain.sHash );
  expect( aProbe.bProbe ).toBe( true );
  expect( aUnimplemented.bNotImplemented ).toBe( true );

  const aPointer = faAt(
    "{#p-aaaaaa >specs/build.md#build-and-test,s-bbbbbb} alpha beta"
  );
  expect( aPointer.sTargets )
    .toBe( "specs/build.md#build-and-test,s-bbbbbb" );
  expect( aPointer.sHash ).toBe( aPlain.sHash );

  const aSurface = faAt( "{#s-aaaaaa surface=browser} body {s-bbbbbb}" );
  const aSameBody = faAt( "{#s-aaaaaa} body {s-bbbbbb}" );
  expect( aSurface.sSurface ).toBe( "browser" );
  expect( aSurface.sHash ).toBe( aSameBody.sHash );
  expect( aSurface.vaInclusion[ 0 ].aRef.sId ).toBe( "s-bbbbbb" );

  const aSurfaceWithoutInclusion = faAt(
    "{#s-aaaaaa surface=browser} no included statement"
  );
  expect( aSurfaceWithoutInclusion.vsReasonAttr )
    .toContain( "surface flag on a statement with no inclusion" );
  const aPointerWithSurface = faAt(
    "{#p-aaaaaa >specs/build.md surface=browser} pointer"
  );
  expect( aPointerWithSurface.vsReasonAttr )
    .toContain( "surface flag on a line of type pointer (p)" );
  const aSurfaceWithBadLabel = faAt( "{#s-aaaaaa surface=browser,terminal} {s-bbbbbb}" );
  expect( aSurfaceWithBadLabel.vsReasonAttr )
    .toContain( "surface flag with more than one label" );
  const aSurfaceWithUppercase = faAt( "{#s-aaaaaa surface=Browser} {s-bbbbbb}" );
  expect( aSurfaceWithUppercase.vsReasonAttr )
    .toContain( "surface flag with a label in another form" );

  const aGuidance = faAt( "{#g-aaaaaa <arch for=fixer via=prompt} route" );
  const aGuidanceWithoutVia = faAt(
    "{#g-aaaaaa <arch for=fixer} route"
  );
  const aGuidanceWithoutAudience = faAt( "{#g-aaaaaa via=prompt} route" );
  expect( aGuidance.bViaPrompt ).toBe( true );
  expect( aGuidance.sHash ).toBe( aGuidanceWithoutVia.sHash );
  expect( aGuidance.sHash ).toBe( aGuidanceWithoutAudience.sHash );

  const aPlaceholder = faAt( "{#s-?goal} unfinished statement" );
  expect( aPlaceholder ).toMatchObject({
    sId: null,
    sLabel: "goal",
    bPlaceholder: true
  });
  expect( faAt( "{#g-aaaaaa for=fixer probe} text" ).vsReasonAttr )
    .toContain( "probe flag on a line of type guidance (g)" );
  expect( faAt( "{#s-?goal not-yet-implemented} text" ).vsReasonAttr )
    .toContain( "not-yet-implemented flag on a placeholder" );
  expect( faAt( "{#m-aaaaaa not-yet-implemented} text" ).vsReasonAttr )
    .toContain( "not-yet-implemented flag on a line of type motive (m)" );
  expect( faAt(
    "{#p-aaaaaa >specs/build.md parts=alpha,beta} text"
  ).vsReasonAttr ).toContain(
    "part list: --split-parts splits it into derived statements"
  );
  expect( faAt( "{#s-aaaaaa surface=} text" ).vsReasonAttr )
    .toContain( "surface flag with an empty label" );
  expect( faAt( "{#x-aaaaaa} text" ).sReasonMalformed )
    .toBe( "malformed: no line type x" );
  expect( faAt( "{#s-aaaaaa} text", "heading" ).sReasonMalformed )
    .toBe( "malformed" );

  const aInclusionOutsideCode = faAt(
    "{#s-aaaaaa} {s-bbbbbb} and `{m-cccccc}`"
  );
  expect( aInclusionOutsideCode.vaInclusion ).toHaveLength( 1 );
  expect( aInclusionOutsideCode.vaInclusion[ 0 ].sWritten )
    .toBe( "{s-bbbbbb}" );
  expect( aInclusionOutsideCode.sHash )
    .toBe( fsHashForText( "{s-bbbbbb} and `{m-cccccc}`" ));

  const aFenced = faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\n## Purpose\n\n"
      + "* {#s-parent} before {s-before}\n"
      + "  ```js\n"
      + "  {s-inside-fence}\n"
      + "  ```\n"
      + "* {#s-after-parent} after {s-after}\n"
  }).vaMarker;
  expect( aFenced[ 0 ].vaInclusion.map(( a ) => a.sWritten ))
    .toEqual([ "{s-before}" ]);
  expect( aFenced[ 1 ].vaInclusion.map(( a ) => a.sWritten ))
    .toEqual([ "{s-after}" ]);
});
