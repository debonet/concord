"use strict";

const { fzAnswers } = require( "./spec-map-query-api.js" );

const fReader = ( sAnswers ) => {
  const vaRecord = [];
  return {
    vaRecord,
    fvaSpec: () => [{
      sPath: "specs/checks.md",
      sText: "# Checks\n\n* {#i-ans001} **Do:** run it. **Look for:** ready.\n"
    }],
    faFilesRead: () => ({ vaCiter: [], vaGuided: [], vaSideBad: [] }),
    fvaRecord: () => vaRecord,
    fbExists: () => false,
    fsTextAt: ( sPath ) => sPath === "answers.json" ? sAnswers : null,
    fAppendRecord: ( aRecord ) => vaRecord.push( aRecord )
  };
};

// @proves s-yurmkw
// @proves s-1r46le
// @proves s-hiu3ve
// @proves s-21250a
/* {#ut-6ejfi9} */ test( "records valid answers and rejects missing or invalid answer files", () => {
  const aAnswer = {
    sId: "i-ans001",
    sHash: "0000000",
    asHashForTarget: {},
    sKey: "pass",
    sNote: "reviewed"
  };
  const reader = fReader( JSON.stringify([ aAnswer ]) );
  let sOut = "", sErr = "";

  expect( fzAnswers(
    reader, "answers.json", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  )).toBe( 0 );
  expect( sErr ).toBe( "" );
  expect( reader.vaRecord ).toEqual([{
    sId: "i-ans001",
    sHash: "0000000",
    sVerdict: "pass",
    sDate: expect.stringMatching( /^\d{4}-\d{2}-\d{2}$/ ),
    sNote: "reviewed",
    asHashForTarget: {}
  }]);
  expect( sOut ).toBe(
    "i-ans001  answered at a text or code that has since changed, "
      + "so it stays stale\n"
  );

  [ null, "not JSON" ].forEach(( sBadAnswers ) => {
    const aBadReader = fReader( sBadAnswers );
    let sBadOut = "", sBadErr = "";
    expect( fzAnswers(
      aBadReader, "answers.json", ( s ) => { sBadOut += s; },
      ( s ) => { sBadErr += s; }
    )).toBe( 1 );
    expect( sBadOut ).toBe( "" );
    expect( sBadErr ).not.toBe( "" );
    expect( aBadReader.vaRecord ).toEqual( [] );
  });
});
