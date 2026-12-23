"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../scripts/artifact-reference-syntax.js" );
const { fsHashForText } = require( "../scripts/artifact-text-identity.js" );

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
// @proves s-yyli5x
// @proves s-5g60sn
// @proves s-wrizbl
// @proves s-6dpng1
// @proves s-hqr5tm
// @proves s-m3nvmc
// @proves s-r1opde
// @proves s-vwf1wr
// @proves s-y1fknl
// @proves s-ymmgey
// @proves s-r8fvxf
/* {#ut-o4818c} */ test( "marker metadata is parsed separately from its statement hash", () => {
  const aPlain = faAt( "{#s-aaaaaa} alpha beta" );
  const aRootedAndFlagged = faAt(
    "{#s-aaaaaa <m-bbbbbb probe not-yet-implemented} alpha beta"
  );
  expect( aRootedAndFlagged.sHash ).toBe( aPlain.sHash );
  expect( aRootedAndFlagged.sList ).toBe( "m-bbbbbb" );
  expect( aRootedAndFlagged.bProbe ).toBe( true );
  expect( aRootedAndFlagged.bNotImplemented ).toBe( true );

  const aPointer = faAt(
    "{#p-aaaaaa >specs/build.md#build-and-test,s-bbbbbb} alpha beta"
  );
  expect( aPointer.sTargets ).toBe( "specs/build.md#build-and-test,s-bbbbbb" );
  expect( aPointer.sHash ).toBe( aPlain.sHash );

  const aGuidance = faAt( "{#g-aaaaaa <arch for=fixer via=prompt} route" );
  expect( aGuidance.sFor ).toBe( "fixer" );
  expect( aGuidance.bViaPrompt ).toBe( true );

  expect( faAt( "{#m-cccccc <arch} Decision" ).sList ).toBe( "arch" );

  const aPlaceholder = faAt( "{#s-?goal} unfinished statement" );
  expect( aPlaceholder ).toMatchObject({
    sId: null, sLabel: "goal", bPlaceholder: true
  });

  const aMalformedInclusion = faAt( "{#s-bbbbbb} {s-bad}" );
  expect( aMalformedInclusion.vaInclusion[ 0 ].aRef ).toBeNull();
  expect( aMalformedInclusion.bMalformed ).toBe( false );

  const aSurface = faAt( "{#s-aaaaaa surface=browser} {s-bbbbbb}" );
  const aSameBody = faAt( "{#s-aaaaaa} {s-bbbbbb}" );
  expect( aSurface.sHash ).toBe( aSameBody.sHash );
});

// @proves s-eab7vh
// @proves s-gry2es
// @proves s-ilmml1
/* {#ut-dsuabo} */ test( "applies marker rules across types, validates ids, and stops at the next marker", () => {
  const vaTyped = [
    [ "{#d-dddddd} definition", "d", "d-dddddd" ],
    [ "{#m-mmmmmm} motive", "m", "m-mmmmmm" ],
    [ "{#i-iiiiii} check", "i", "i-iiiiii" ]
  ].map(([ sText, sType, sId ]) => {
    const aMarker = faAt( sText );
    expect( aMarker ).toMatchObject({ sType, sId, bMalformed: false });
    return aMarker;
  });
  expect( vaTyped.map(( aMarker ) => aMarker.sText )).toEqual([
    "definition", "motive", "check"
  ]);

  for( const sInvalid of [
    "{#s-abc12} too short",
    "{#s-abc1234} too long",
    "{#s-Abc123} uppercase"
  ]){
    expect( faAt( sInvalid )).toMatchObject({
      sId: null,
      bMalformed: true
    });
  }
  expect( faAt( "{#s-aaaaaa without a closing brace" )).toMatchObject({
    sId: "s-aaaaaa",
    bClosed: false,
    bMalformed: true
  });

  const sText = "{#s-aaaaaa} first statement {#m-bbbbbb} second statement";
  const vaMarker = faParseSpec({
    sPath: "specs/example.md",
    sText: "# Example\n\n## Purpose\n\n* " + sText
  }).vaMarker;
  const [ aFirst, aSecond ] = vaMarker;

  expect( aFirst.sText ).toBe( "first statement" );
  expect( aFirst.sText ).not.toContain( "second statement" );
  expect( aSecond.sText ).toBe( "second statement" );
});
