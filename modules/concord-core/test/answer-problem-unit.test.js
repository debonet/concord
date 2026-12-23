"use strict";

const { fsProblemForAnswers } = require(
  "../scripts/query-record-answers.js"
).faQueryRecordAnswerOperations({
  fsProblemForCheckId: ( aModel, sId ) => {
    const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
    if( vaMarker.length !== 1 ){
      return "query: " + sId + ( vaMarker.length === 0
        ? " is missing\n" : " is ambiguous\n" );
    }
    return vaMarker[ 0 ].sType === "i"
      ? null : "query: " + sId + " is not an interactive check\n";
  }
});

const aModel = {
  avaMarkerForId: new Map([
    [ "i-abc123", [{ sType: "i" }]],
    [ "s-def456", [{ sType: "s" }]],
    [ "i-dup123", [{ sType: "i" }, { sType: "i" }]]
  ])
};

// @proves s-21250a
/* {#ut-zjpijx} */ test( "answer problem detection accepts one valid check and rejects bad files or ids", () => {
  expect( fsProblemForAnswers( "answers.json", null, aModel )).toBe(
    "query: no file at answers.json\n"
  );
  expect( fsProblemForAnswers( "answers.json", "not json", aModel )).toBe(
    "query: answers.json is not a JSON array of answers\n"
  );

  const faAnswer = ( sId ) => JSON.stringify([{
    sId, sHash: "1234567", asHashForTarget: {}, sKey: "pass", sNote: ""
  }]);
  expect( fsProblemForAnswers(
    "answers.json", faAnswer( "missing" ), aModel
  )).toContain( "missing" );
  expect( fsProblemForAnswers(
    "answers.json", faAnswer( "s-def456" ), aModel
  )).toContain( "s-def456" );
  expect( fsProblemForAnswers(
    "answers.json", faAnswer( "i-dup123" ), aModel
  )).toContain( "i-dup123" );
  expect( fsProblemForAnswers(
    "answers.json", faAnswer( "i-abc123" ), aModel
  )).toBe( null );
  expect( fsProblemForAnswers( "answers.json", "[]", aModel )).toBe( null );
});
