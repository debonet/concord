"use strict";

const { faParser } = require( "../../artifact-model/scripts/artifact-parser.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const aMarkdownStructure = require(
  "../../artifact-model/scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { fvaSpecIncluded } = require(
  "../scripts/specification-inclusion-expansion.js"
);
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

const { faParseSpec } = faParser({
  aMarkdownStructure: { ...aMarkdownStructure, fvnLineStart },
  aReferenceSyntax
});

const fvaParsed = ( sParent ) => [ faParseSpec({
  sPath: "specs/inclusions.md",
  sText: [
    "# Inclusions", "",
    "* {#s-aaaaaa} " + sParent,
    "* {#s-bbbbbb} Prefix {s-aaaaaa} suffix.",
    "* {#s-cccccc} Wrap {s-bbbbbb} ending.",
    "* {#s-dddddd} Keep {s-zzzzzz} unresolved."
  ].join( "\n" )
}) ];

// @proves s-0b7m1c
// @proves s-4w1s8q
// @proves s-fc4ubx
// @proves s-83mryk
/* {#ut-lk7n52} */ test( "uses the parse cache to hash expanded inclusion text", () => {
  const aParseCache = {
    fsHash: jest.fn(( sText, fHash ) => fHash( sText ))
  };
  const aParsed = fvaParsed( "Parent text." );
  const aParentRaw = aParsed[ 0 ].vaMarker[ 0 ];
  const [ aIncluded ] = fvaSpecIncluded( aParsed, aParseCache );
  const [ aParent, , , aUnresolved ] = aIncluded.vaMarker;

  expect( aParent ).toBe( aParentRaw );
  expect( aParseCache.fsHash ).toHaveBeenCalledWith(
    "Prefix Parent text. suffix.", fsHashForText
  );
  expect( aIncluded.vaMarker[ 1 ].sHash )
    .toBe( fsHashForText( "Prefix Parent text. suffix." ));
  expect( aUnresolved.sTextIncluded ).toBe( "Keep {s-zzzzzz} unresolved." );
  expect( aUnresolved.sHash )
    .toBe( fsHashForText( "Keep {s-zzzzzz} unresolved." ));

  const [ aChanged ] = fvaSpecIncluded(
    fvaParsed( "Other parent text." ), aParseCache
  );
  expect( aChanged.vaMarker[ 1 ].sHash )
    .not.toBe( aIncluded.vaMarker[ 1 ].sHash );
});
