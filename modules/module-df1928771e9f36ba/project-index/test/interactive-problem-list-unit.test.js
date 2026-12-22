"use strict";

const { fvaProblemForChecks } = require( "../scripts/human-check-analysis.js" );

// @proves s-ddsepn
/* {#ut-2suzkw} */ test( "problem lists include only checks whose latest non-reset verdict is open", () => {
  const aChecks = [
    { sId: "i-fail1", vaRecord: [{ sVerdict: "fail", sNote: "" }] },
    { sId: "i-note1", vaRecord: [{ sVerdict: "pass", sNote: "recheck" }] },
    { sId: "i-clear1", vaRecord: [{ sVerdict: "pass", sNote: "" }] },
    { sId: "i-reop1", vaRecord: [
      { sVerdict: "fail", sNote: "" }, { sVerdict: "reopen", sNote: "" }
    ]}
  ];

  expect( fvaProblemForChecks( aChecks ).map(( aCheck ) => aCheck.sId ))
    .toEqual([ "i-fail1", "i-note1" ]);
});
