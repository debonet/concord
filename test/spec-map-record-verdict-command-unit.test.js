"use strict";

const { fzRecord } = require( "./spec-map-query-api.js" );

const faReader = ( vaSpec ) => {
  const vaRecord = [];
  return {
    vaRecord,
    fvaSpec: () => vaSpec,
    faFilesRead: () => ({ vaGuided: [], vaCiter: [], vaSideBad: [] }),
    fvaRecord: () => vaRecord,
    fbExists: () => false,
    fAppendRecord: ( aRecord ) => vaRecord.push( aRecord )
  };
};

// @proves s-iz8176
// @proves s-khw3hm
// @proves s-ggobif
// @proves s-j0u6oi
// @proves s-5maqkz
/* {#ut-sqdlpl} */ test( "records each submitted verdict and rejects a non-check id", () => {
  jest.useFakeTimers().setSystemTime( new Date( "2026-12-10T12:00:00Z" ));
  try{
    const reader = faReader([{
      sPath: "specs/checks.md",
      sText: [
        "# Checks",
        "",
        "* {#i-check1} **Do:** press the control. **Look for:** ready.",
        "* {#s-rule01 <arch} A normal requirement.",
        ""
      ].join( "\n" )
    }]);
    let sErr = "";

    [
      [ "--pass", "pass", "done" ],
      [ "--fail", "fail", "" ],
      [ "--unable", "unable", "" ],
      [ "--reopen", "reopen", "" ]
    ].forEach(([ sFlag, sVerdict, sNote ]) => {
      const vsArg = [ sFlag, "i-check1" ];
      if( sNote !== "" ){ vsArg.push( "--note", sNote );}
      expect( fzRecord( reader, vsArg,
        ( sText ) => { sErr += sText; })).toBe( 0 );
      expect( reader.vaRecord.at( -1 )).toEqual({
        sId: "i-check1",
        sHash: expect.stringMatching( /^[a-f0-9]{7}$/ ),
        sVerdict,
        sDate: "2026-12-10",
        sNote,
        asHashForTarget: {}
      });
    });
    expect( sErr ).toBe( "" );

    expect( fzRecord( reader, [ "--unable", "s-rule01" ],
      ( sText ) => { sErr += sText; })).toBe( 1 );
    expect( sErr ).toContain( "is a line of type statement (s)" );
    expect( reader.vaRecord ).toHaveLength( 4 );

    const readerDuplicate = faReader([
      {
        sPath: "specs/first.md",
        sText: "* {#i-dup001} **Do:** check. **Look for:** ready.\n"
      },
      {
        sPath: "specs/second.md",
        sText: "* {#i-dup001} **Do:** check again. **Look for:** ready.\n"
      }
    ]);
    let sDuplicateErr = "";
    expect( fzRecord( readerDuplicate, [ "--pass", "i-dup001" ],
      ( sText ) => { sDuplicateErr += sText; })).toBe( 1 );
    expect( sDuplicateErr ).toContain( "marked at 2 places" );
    expect( readerDuplicate.vaRecord ).toHaveLength( 0 );
  }
  finally{
    jest.useRealTimers();
  }
});
