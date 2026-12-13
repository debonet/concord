"use strict";

const { faProblemForMember } = require( "../scripts/concord-config.js" );

// @proves s-y64nb6
/* {#ut-d4bioj} */ test( "member schema problems retain the offending member or path", () => {
  const aValidMember = faProblemForMember({
    fsProblem: () => null
  }, {}, "coverage.runs[0].directory");
  expect( aValidMember ).toBeNull();

  const aMemberProblem = faProblemForMember({
    fsProblem: () => "is not a non-empty string"
  }, 3, "coverage.runs[0].directory");
  expect( aMemberProblem ).toEqual({
    sMember: "coverage.runs[0].directory",
    sProblem: "is not a non-empty string"
  });

  const aCustomProblem = faProblemForMember({
    faProblem: ( x, sMember ) => ({
      sMember, sProblem: "must be one of the allowed values"
    })
  }, "unknown", "runner");
  expect( aCustomProblem ).toEqual({
    sMember: "runner",
    sProblem: "must be one of the allowed values"
  });
});
