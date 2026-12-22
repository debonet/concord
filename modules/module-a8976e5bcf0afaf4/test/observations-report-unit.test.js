"use strict";

const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);
const { faObservations } = require(
  "../scripts/observations.js"
);

// @proves s-89dowx
// @proves s-lko4ia
// @proves s-cz0mnp
// @proves s-1vfjup
// @proves s-bf7qnq
// @proves s-8782no
/* {#ut-43fcu7} */ test( "observation report aggregates valid entries, malformed entries, citations and missing-file state", () => {
  const aKit = {
    fvsKindForLines: ( vsLine ) => vsLine.map(( sLine ) => (
      sLine.startsWith( "## " ) ? "heading" : "paragraph"
    )),
    fvnLineStart,
    fbBodyInSpec: () => false,
    faMarkerForId: () => null,
    fsWords: ( sText ) => sText.trim().split( /\s+/ ).slice( 0, 3 ).join( " " ),
    fvaBlockForKind: ( vsKind ) => [{
      vnLine: vsKind.map(( _sKind, nLine ) => nLine )
    }],
    fvtSpanForText: () => [],
    fbInSpan: () => false,
    fnLineAt
  };
  const aInput = {
    sPathObs: "observations.md",
    sTextObs: [
      "# Observations",
      "",
      "## {#o-abc123} A current observation",
      "## {#o-def456}",
      ""
    ].join( "\n" ),
    vaSpec: [{
      sPath: "specs/a.md",
      sText: "Cites [o-abc123] and [o-zzz999].\n"
    }],
    vaRules: [],
    vaCode: []
  };

  const aReport = faObservations( aInput, aKit );
  expect( aReport.vaObs ).toHaveLength( 1 );
  expect( aReport.vaObs[ 0 ]).toMatchObject({
    sId: "o-abc123", sStatus: "open", cCited: 1
  });
  expect( aReport.vaObsBad.map(( aEntry ) => aEntry.sReason ))
    .toEqual([ "empty title" ]);
  expect( aReport.vaCitationDangling.map(( aCitation ) => aCitation.sId ))
    .toEqual([ "o-zzz999" ]);
  expect( aReport.vsLineObs ).toEqual([
    "observations.md:3  o-abc123  A current observation  open  cited 1"
  ]);
  expect( aReport.sLineObsCount ).toBe( "Observations: 1, 0 retirable" );

  const aMissing = faObservations({
    ...aInput, sTextObs: null
  }, aKit );
  expect( aMissing.vaEntry ).toEqual([]);
  expect( aMissing.vaObs ).toEqual([]);
  expect( aMissing.vaCitationDangling.map(( aCitation ) => aCitation.sId ))
    .toEqual([ "o-abc123", "o-zzz999" ]);
  expect( aMissing.sLineObsCount ).toBe( "Observations: 0, 0 retirable" );
});
