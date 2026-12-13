"use strict";

const { fvaEntryForFile } = require( "../scripts/spec-map-observations.js" );

const faKit = ( sCollidingBody ) => ({
  fvsKindForLines: ( vsLine ) => vsLine.map(( sLine ) => (
    /^#{1,6}\s/.test( sLine ) ? "heading" : "text"
  )),
  fvnLineStart: ( vsLine ) => {
    let nOffset = 0;
    return vsLine.map(( sLine ) => {
      const nStart = nOffset;
      nOffset += sLine.length + 1;
      return nStart;
    });
  },
  fbBodyInSpec: ( sBody ) => sBody === sCollidingBody
});

const faEntries = ( vsHeading, sCollidingBody = null ) => fvaEntryForFile({
  sPath: "observations.md",
  sText: [ "# Observations", ...vsHeading ].join( "\n" )
}, faKit( sCollidingBody ));

// @proves s-79nr8u
// @proves s-dirf89
/* {#ut-1ilqh1} */ test( "duplicate observation ids and spec marker bodies are rejected", () => {
  const vaDuplicate = faEntries([
    "## {#o-dup001} First entry",
    "## {#o-dup001} Second entry",
    "## {#o-uniq01} Unique entry"
  ]);
  expect( vaDuplicate.map(( aEntry ) => aEntry.sReason )).toEqual([
    "id held by two or more entries",
    "id held by two or more entries",
    null
  ]);

  const vaCollision = faEntries([
    "## {#o-spec01} Marker collision"
  ], "spec01");
  expect( vaCollision[ 0 ].sReason ).toBe( "id body held by a spec marker" );
});
