"use strict";

const { fvaEntryForFile } = require( "../scripts/spec-map-observations.js" );

const faKit = {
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
  faMarkerForId: ( sId ) => ({ sId, sHash: "7654321" }),
  fsTypeLine: ( sType ) => sType,
  fbBodyInSpec: () => false
};

// @proves s-fm48u9
// @proves s-7rzud7
/* {#ut-yc9w9i} */ test( "only level-two observation headings define entries; preamble and subsections do not", () => {
  expect( fvaEntryForFile( null, faKit )).toEqual( [] );
  expect( fvaEntryForFile({ sPath: "observations.md", sText: "# Intro\nplain preamble" }, faKit ))
    .toEqual( [] );

  const aFile = {
    sPath: "observations.md",
    sText: [
      "# Observations",
      "Preamble text is not an entry.",
      "## {#o-aaa111} First entry",
      "Body of the first entry.",
      "### A subsection remains in the first entry.",
      "More first-entry text.",
      "## {#o-bbb222} Second entry",
      "Body of the second entry through end of file."
    ].join( "\n" )
  };
  const vaEntry = fvaEntryForFile( aFile, faKit );
  expect( vaEntry.map(( aEntry ) => [ aEntry.sId, aEntry.nLine, aEntry.sTitle ])).toEqual([
    [ "o-aaa111", 3, "First entry" ],
    [ "o-bbb222", 7, "Second entry" ]
  ]);
});
