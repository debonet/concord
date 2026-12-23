"use strict";

const { faParser } = require( "../scripts/artifact-parser.js" );
const aMarkdownStructure = require(
  "../scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require(
  "../scripts/artifact-reference-syntax.js"
);
const { faParseSpec } = faParser({ aMarkdownStructure, aReferenceSyntax });

const faMarkerForText = ( sText ) => faParseSpec({
  sPath: "specs/example.md",
  sText: `* {#s-parent} ${sText}\n`
}).vaMarker[ 0 ];

// @proves s-ixasv4
// @proves s-r8fvxf
/* {#ut-bwfdan} */ test( "an inclusion records its parsed target and original source position", () => {
  const aMarker = faMarkerForText( "Before {s-abc123} after" );
  expect( aMarker.vaInclusion ).toHaveLength( 1 );
  expect( aMarker.bMalformed ).toBe( false );
  expect( aMarker.vaInclusion[ 0 ] ).toMatchObject({
    sWritten: "{s-abc123}",
    aRef: {
      sRef: "s-abc123", sId: "s-abc123", sStamp: null,
      sLabel: null, sType: "s"
    },
    sPath: "specs/example.md",
    nLine: 1
  });
  expect( aMarker.vaInclusion[ 0 ].nOffset ).toBeGreaterThan( 0 );

  expect( faMarkerForText( "{m-?heading}" ).vaInclusion[ 0 ].aRef )
    .toMatchObject({ sId: null, sLabel: "heading", sType: "m" });
  expect( faMarkerForText( "{s-abc123" ).vaInclusion[ 0 ] )
    .toMatchObject({ sWritten: "{s-abc123", aRef: null });
  expect( faMarkerForText( "{s-bad}" ).vaInclusion[ 0 ] )
    .toMatchObject({ sWritten: "{s-bad}", aRef: null });
});

// @proves s-3vhy40
/* {#ut-f3yls7} */ test( "inclusion syntax accepts s/m ids and typed labels without stamps", () => {
  const vsRef = [ "s-abc123", "m-def456", "s-?rule1", "m-?why2" ];
  vsRef.forEach(( sRef ) => {
    const aInclusion = faMarkerForText( `{${sRef}}` ).vaInclusion[ 0 ];
    expect( aInclusion.aRef ).toMatchObject({ sType: sRef[ 0 ], sStamp: null });
  });
  expect( faMarkerForText( `{${"s-abc123@" + "1234567"}}` )
    .vaInclusion[ 0 ].aRef ).toBeNull();
  expect( faMarkerForText( "{m-def456}" ).vaInclusion[ 0 ].aRef )
    .toMatchObject({ sType: "m", sId: "m-def456", sStamp: null });
});
