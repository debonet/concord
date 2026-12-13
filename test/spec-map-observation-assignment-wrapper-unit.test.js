"use strict";

const { fvsLineAssignObservations } = require( "../scripts/spec-map-index.js" );

const aModel = {
  avaMarkerForId: new Map(),
  avaMarkerForBody: new Set()
};

// @proves s-h5caok
// @proves s-a40yzg
// @proves s-q1vbs8
// @proves s-yurmkw
/* {#ut-nd7m01} */ test( "assigns observation ids only when an observations file needs changes", () => {
  let sText = "## {#o-?} Example observation\nDescription stays unchanged.\n";
  const vaWrite = [];
  const reader = {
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
  }, aModel, minter )).toEqual( [] );

  expect( fvsLineAssignObservations( reader, aModel, minter )).toEqual([
    "observations.md:1  o-new001  Example observation\n"
  ]);
  expect( vaWrite ).toEqual([
    [
      "observations.md",
      "## {#o-new001} Example observation\nDescription stays unchanged.\n"
    ]
  ]);

  expect( fvsLineAssignObservations( reader, aModel, minter )).toEqual( [] );
  expect( vaWrite ).toHaveLength( 1 );
});
