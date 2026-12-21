"use strict";

jest.mock( "../../scripts/modularization-decision-reader.js", () => ({
  faReadDecisions: () => ({
    sProblem: ".concord/module-proposal-decisions: unreadable",
    maRecord: new Map()
  })
}));

const { faState } = require( "../../scripts/modularization-state-core.js" );

// @proves s-vbfb1e
/* {#ut-sterr1} */ test( "proposal state leaves every recommendation open when decision reading fails", () => {
  const vaRecommendation = [{ id: "mod-1111111111111111", kind: "model-proposal" }];
  const aState = faState( "/project", vaRecommendation );
  expect( aState.sProblem ).toContain( "unreadable" );
  expect( aState.vaOpen ).toEqual( vaRecommendation );
  expect( aState.maRecord ).toEqual( new Map());
});
