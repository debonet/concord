"use strict";

const { fvsLineAssignObservations } = require(
  "../scripts/observation-remapping.js"
);

const aModel = {
  avaMarkerForId: new Map(),
  avaMarkerForBody: new Set()
};

const aSupport = {
  fvsKindForLines: ( vsLine ) => vsLine.map(( sLine ) => (
    sLine.startsWith( "## " ) ? "heading" : "text"
  )),
  fvaBlockForKind: () => [],
  fvtSpanForText: () => [],
  fbInSpan: () => false,
  fvnLineStart: ( vsLine ) => vsLine.map(( sLine, n ) => (
    vsLine.slice( 0, n ).reduce(( nSum, sOther ) => nSum + sOther.length + 1, 0 )
  )),
  fnLineAt: () => 0,
  fsWords: ( sText ) => sText,
  fsTypeLine: () => "specification statement"
};

// @proves s-e96112
// @proves s-a40yzg
// @proves s-xx6i82
// @proves s-k4mjac
/* {#ut-nd7m01} */ test( "assigns observation ids only when an observations file needs changes", () => {
  let sText = "## {#o-?} Example observation\nDescription stays unchanged.\n";
  const vaWrite = [];
  const reader = {
    faLanguageForPath: () => null,
    faObservationFile: () => sText === null ? null : {
      sPath: "observations.md",
      sText
    },
    fWriteAt: ( sPath, sUpdated ) => {
      vaWrite.push([ sPath, sUpdated ]);
      sText = sUpdated;
    }
  };
  const minter = {
    fsId: ( sType ) => {
      expect( sType ).toBe( "o" );
      return "o-new001";
    }
  };

  expect( fvsLineAssignObservations({
    faObservationFile: () => null,
    fWriteAt: jest.fn()
  }, aModel, minter, () => false, aSupport )).toEqual( [] );

  expect( fvsLineAssignObservations(
    reader, aModel, minter, () => false, aSupport
  )).toEqual([
    "observations.md:1  o-new001  Example observation\n"
  ]);
  expect( vaWrite ).toEqual([
    [
      "observations.md",
      "## {#o-new001} Example observation\nDescription stays unchanged.\n"
    ]
  ]);

  expect( fvsLineAssignObservations(
    reader, aModel, minter, () => false, aSupport
  )).toEqual( [] );
  expect( vaWrite ).toHaveLength( 1 );
});
