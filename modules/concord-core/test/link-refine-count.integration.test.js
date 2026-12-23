"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/link-refine.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

const sDirTmp = path.join( require("path").resolve(__dirname, "../../../test"), "../tmp" );
const fWrite = ( sRoot, sRel, sText ) => {
  const sPath = path.join( sRoot, sRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

// @proves s-0ueftg
// @proves s-6bdb49
/* {#it-3a47fw} */ test( "count prints only the open total or the selected shard total", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirTmp, "link-refine-count-" ));
  const sStatement = "The fixture behavior is preserved.";
  try{
    fWrite( sRoot, "concord.json", JSON.stringify({
      name: "link-refine count fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "src", "test" ],
      ignored_directories: [],
      record_file: "tmp/record.json"
    }) + "\n" );
    fWrite( sRoot, "specs/count.md", [
      "# Count fixture", "", "* {#s-abcdef} " + sStatement, ""
    ].join( "\n" ));
    const sStatementHash = fsHashForText( sStatement );
    for( const sName of [ "a", "b" ] ){
      fWrite( sRoot, `src/${sName}.js`, [
        `// @implements s-abcdef@${sStatementHash}`,
        `const ${sName} = true;`, ""
      ].join( "\n" ));
    }

    const fRun = ( vaArg ) => {
      let sStdout = "", sStderr = "";
      const cStatus = fzMain(
        vaArg, sRoot,
        ( sText ) => { sStdout += sText; },
        ( sText ) => { sStderr += sText; }
      );
      return { cStatus, sStdout, sStderr };
    };

    const aAll = fRun([ "--count" ]);
    expect( aAll ).toEqual({ cStatus: 0, sStdout: "2\n", sStderr: "" });
    const aFirst = fRun([ "--count", "--shard", "1/2" ]);
    const aSecond = fRun([ "--count", "--shard", "2/2" ]);
    expect( aFirst.cStatus ).toBe( 0 );
    expect( aSecond.cStatus ).toBe( 0 );
    expect( aFirst.sStderr ).toBe( "" );
    expect( aSecond.sStderr ).toBe( "" );
    expect( aFirst.sStdout ).toMatch( /^[0-2]\n$/ );
    expect( aSecond.sStdout ).toMatch( /^[0-2]\n$/ );
    expect( Number( aFirst.sStdout ) + Number( aSecond.sStdout ) ).toBe( 2 );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
