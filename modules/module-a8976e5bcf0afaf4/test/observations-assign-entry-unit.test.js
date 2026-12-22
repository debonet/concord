"use strict";

const { fvnLineStart } = require( "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js" );
const { faAssignObservations } = require(
  "../scripts/observations.js"
);

// @proves s-hxmtfy
// @proves s-f10zxs
// @proves s-q1vbs8
// @proves s-6v4k2m
// @proves s-7gqzpb
/* {#ut-gkylch} */ test( "assignment leaves malformed entries and unrelated text unchanged", () => {
  const sBefore = [
    "## {#o-? >s-abc123} A placeholder",
    "## {#o-cur001 >s-abc123} An unstamped target",
    "## {#o-cur002 >s-abc123@abcdef1} A current target",
    "## {#o-stl001 >s-abc123@deadbee} A stale target",
    "## {#o-bad001 >s-zzz999} An unresolved target",
    "Unrelated body text and citation [o-cite01] stay exactly as written.",
    ""
  ].join( "\n" );
  const aKit = {
    fvsKindForLines: ( vsLine ) => vsLine.map(( sLine ) => (
      sLine.startsWith( "## " ) ? "heading" : "paragraph"
    )),
    fvnLineStart,
    faMarkerForId: ( sId ) => sId === "s-abc123"
      ? { sHash: "abcdef1" } : null,
    fbLegacySpecificationLinkHashes: () => true,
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
    "Unrelated body text and citation [o-cite01] stay exactly as written.",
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
