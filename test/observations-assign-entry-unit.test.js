"use strict";

const { fvnLineStart } = require( "../scripts/spec-map-index.js" );
const { faAssignObservations } = require(
  "../scripts/spec-map-observations.js"
);

// @proves s-hxmtfy
// @proves s-u1vl7x
/* {#ut-gkylch} */ test( "assignment leaves malformed entries and unrelated text unchanged", () => {
  const sBefore = [
    "## {#o-? >s-abc123} A placeholder",
    "## {#o-cur001 >s-abc123} An unstamped target",
    "## {#o-cur002 >s-abc123@abcdef1} A current target",
    "## {#o-stl001 >s-abc123@deadbee} A stale target",
    "## {#o-bad001 >s-zzz999} An unresolved target",
    "Unrelated body text stays exactly as written.",
    ""
  ].join( "\n" );
  const aKit = {
    fvsKindForLines: ( vsLine ) => vsLine.map(( sLine ) => (
      sLine.startsWith( "## " ) ? "heading" : "paragraph"
    )),
    fvnLineStart,
    faMarkerForId: ( sId ) => sId === "s-abc123"
      ? { sHash: "abcdef1" } : null,
    fbBodyInSpec: () => false,
    fsWords: ( sText ) => sText.trim()
  };
  const fAssign = ( sText ) => faAssignObservations({
    sPath: "observations.md", sText
  }, () => "o-new001", aKit );

  const aAssigned = fAssign( sBefore );
  expect( aAssigned.bChanged ).toBe( true );
  expect( aAssigned.sText ).toBe([
    "## {#o-new001 >s-abc123} A placeholder",
    "## {#o-cur001 >s-abc123} An unstamped target",
    "## {#o-cur002 >s-abc123} A current target",
    "## {#o-stl001 >s-abc123} A stale target",
    "## {#o-bad001 >s-zzz999} An unresolved target",
    "Unrelated body text stays exactly as written.",
    ""
  ].join( "\n" ));
  expect( aAssigned.vsLine ).toEqual([
    "observations.md:1  o-new001  A placeholder\n",
    "observations.md:3  o-cur002  s-abc123\n",
    "observations.md:4  o-stl001  s-abc123\n"
  ]);

  const aAgain = fAssign( aAssigned.sText );
  expect( aAgain ).toEqual({
    bChanged: false,
    sText: aAssigned.sText,
    vsLine: []
  });
});
