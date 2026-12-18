"use strict";

const { faRecordForAnswer } = require( "../../../test/query-test-api.js" );

// @proves s-hiu3ve
/* {#ut-qzrrny} */ test( "records each answer field with the current date", () => {
  jest.useFakeTimers().setSystemTime( new Date( "2026-12-10T12:00:00Z" ));
  try{
    const aAnswer = {
      sId: "i-check1",
      sHash: "abcdef0",
      sKey: "pass",
      sNote: "checked against the current implementation",
      asHashForTarget: [ "s-target1@1234567" ]
    };

    expect( faRecordForAnswer( aAnswer )).toEqual({
      sId: "i-check1",
      sHash: "abcdef0",
      sVerdict: "pass",
      sDate: "2026-12-10",
      sNote: "checked against the current implementation",
      asHashForTarget: [ "s-target1@1234567" ]
    });
  }
  finally{
    jest.useRealTimers();
  }
});
