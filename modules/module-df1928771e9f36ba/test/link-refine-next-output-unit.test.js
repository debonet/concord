"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/link-refine.js" );
const { fsHashForText } = require( "../artifact-model/scripts/artifact-text-identity.js" );

const sTmp = path.join( __dirname, "../../../tmp" );
const sBehavior = "The candidate output includes its review context.";

const fWrite = ( sRoot, sFile, sText ) => {
  const sPath = path.join( sRoot, sFile );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

// @spec modules/module-df1928771e9f36ba/specs/link-refinement.md
// @proves s-fqam7r
/* {#ut-ylixqv} */ test( "next returns a structured candidate with a continuation", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "link-refine-next-unit-" ));
  const sHash = fsHashForText( sBehavior );
  try{
    fWrite( sRoot, "concord.json", JSON.stringify({
      name: "next-output unit fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "unit", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "src" ],
      ignored_directories: [],
      record_file: "tmp/record.json"
    }) + "\n" );
    fWrite( sRoot, "specs/a.md", [
      "# Fixture", "", `* {#s-rf0001} ${sBehavior}`, ""
    ].join( "\n" ));
    fWrite( sRoot, "test/a.test.js", [
      "// @spec specs/a.md",
      `// @proves s-rf0001@${sHash}`,
      "/* {#ut-fixtur} */ test( \"fixture behavior\", () => {} );", ""
    ].join( "\n" ));
    fWrite( sRoot, "src/a.js", [
      `// @implements s-rf0001@${sHash}`,
      "export const value = true;", ""
    ].join( "\n" ));

    let sStdout = "", sStderr = "";
    const cStatus = fzMain( [ "--next" ], sRoot,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; }
    );
    expect( cStatus ).toBe( 0 );
    expect( sStderr ).toBe( "" );
    const aResult = JSON.parse( sStdout );
    expect( aResult ).toMatchObject({
      available: true,
      remaining_count: 0,
      file_remaining_count: 0,
      file_complete: true,
      candidate: {
        relationship: "implements",
        code_file: "src/a.js",
        implemented_statements: [
          expect.objectContaining({ sId: "s-rf0001", sText: sBehavior })
        ]
      }
    });
    expect( aResult.next_command ).toContain( "concord diagnostics" );
    expect( aResult.next_command ).toContain( "concord migrate link-refine --next" );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
