"use strict";

const { faProblemForCheck } = require( "../scripts/human-check-analysis.js" );

// @proves s-ddsepn
/* {#ut-zhv4yt} */ test( "the last non-reset verdict determines whether a check has an open problem", () => {
  const aCheck = { sId: "i-check1", sStatus: "stale" };
  expect( faProblemForCheck({ ...aCheck, vaRecord: [] })).toBeNull();
  expect( faProblemForCheck({ ...aCheck, vaRecord: [
    { sVerdict: "reset" }
  ]})).toBeNull();

  const aFailed = { sVerdict: "fail", sNote: "" };
  expect( faProblemForCheck({ ...aCheck, vaRecord: [ aFailed ] }))
    .toEqual({ ...aCheck, vaRecord: [ aFailed ], aRecord: aFailed });

  for( const sVerdict of [ "pass", "unable" ]){
    const aWithNote = { sVerdict, sNote: "needs another look" };
    const aWithResetAfter = [
      { sVerdict: "reset" }, aWithNote, { sVerdict: "reset" }
    ];
    expect( faProblemForCheck({ ...aCheck, vaRecord: aWithResetAfter }))
      .toEqual({ ...aCheck, vaRecord: aWithResetAfter, aRecord: aWithNote });
    expect( faProblemForCheck({
      ...aCheck, vaRecord: [{ sVerdict, sNote: "" }]
    })).toBeNull();
  }

  expect( faProblemForCheck({ ...aCheck, vaRecord: [
    { sVerdict: "fail" }, { sVerdict: "reopen", sNote: "" }
  ]})).toBeNull();
});
