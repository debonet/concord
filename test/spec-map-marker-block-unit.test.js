"use strict";

const {
  fvaMarkerForBlock, fsLeadForBlock, fvxH2ForLine
} = require( "../scripts/spec-map-index.js" );

const faBlock = ( sText ) => ({
  nBlock: 0,
  sKind: "paragraph",
  sText,
  vnLine: [ 0 ],
  vaSeg: [{ nLine: 0, nCol: 0, nStart: 0 }]
});

// @proves s-eab7vh
// @proves s-8yzzoh
// @proves s-ilmml1
/* {#ut-wz476i} */ test( "maps every marker type to the text through the next marker", () => {
  const sText = [
    "{#s-aaaaaa} statement. {#p-bbbbbb} pointer. {#d-cccccc} definition.",
    "{#m-dddddd} motive. {#i-eeeeee} check. {#g-ffffff} guidance."
  ].join( " " );
  const aCtx = { sPath: "specs/sample.md", vnLineStart: [ 0 ] };
  const vaMarker = fvaMarkerForBlock( aCtx, faBlock( sText ));

  expect( vaMarker.map(( aMarker ) => aMarker.sType )).toEqual([
    "s", "p", "d", "m", "i", "g"
  ]);
  expect( vaMarker.map(( aMarker ) => aMarker.sId )).toEqual([
    "s-aaaaaa", "p-bbbbbb", "d-cccccc", "m-dddddd", "i-eeeeee",
    "g-ffffff"
  ]);
  expect( vaMarker.map(( aMarker ) => aMarker.sText )).toEqual([
    "statement.", "pointer.", "definition.", "motive.", "check.",
    "guidance."
  ]);
});

// @proves s-ilmml1
/* {#ut-5gx7od} */ test( "returns unmarked lead text before the first marker", () => {
  expect( fsLeadForBlock( faBlock(
    "  Unmarked words {#s-aaaaaa} covered statement."
  ))).toBe( "Unmarked words" );
  expect( fsLeadForBlock( faBlock( "{#s-aaaaaa} covered statement." )))
    .toBe( "" );
  expect( fsLeadForBlock( faBlock( "  No marker\n in this block.  " )))
    .toBe( "No marker in this block." );
  expect( fsLeadForBlock( faBlock(
    "A code span `contains {#s-aaaaaa}` but no active marker."
  ))).toBe( "A code span `contains {#s-aaaaaa}` but no active marker." );
});

// @proves s-tv24sx
/* {#ut-t697u4} */ test( "tracks level-two heading context and resets it at a title", () => {
  const vsLine = [
    "# Intro", "intro text", "## Purpose", "purpose text", "## API",
    "api text", "# Next", "next text", "## Required", "required text"
  ];
  const vsKind = [
    "heading", "text", "heading", "text", "heading", "text", "heading",
    "text", "heading", "text"
  ];

  expect( fvxH2ForLine( vsLine, vsKind )).toEqual([
    null, null, "## Purpose", "## Purpose", "## API", "## API", "", "",
    "## Required", "## Required"
  ]);
});
