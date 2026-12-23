"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faRemapOperation } = require( "../scripts/artifact-remapping.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );
const { fzAssign } = faRemapOperation();
const sRoot = path.join(
  require("path").resolve(__dirname, "../../../test"), "../tmp/concord-remap-command-integration"
);
const sBody = "Remap assigns stable ids to newly declared test and "
  + "implementation groups.";

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-ph4exx
/* {#it-mhb7y5} */ test(
  "does not classify a legacy test identity without link evidence",
  () => {
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: []
    });
    fs.writeFileSync( path.join( sRoot, "specs", "remap.md" ),
      "# Remap\n\n* {#s-rem001} " + sBody + "\n" );
    const sPathTest = path.join( sRoot, "test", "legacy.test.js" );
    const sOriginalTest = '/* {#t-abc123} */ test( "legacy", () => {} );\n';
    fs.writeFileSync( sPathTest, sOriginalTest );

    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBe( null );
    const vsOutput = [];
    expect( fzAssign( aContext.reader,
      ( sText ) => vsOutput.push( sText ))).toBe( 0 );

    expect( fs.readFileSync( sPathTest, "utf8" )).toBe( sOriginalTest );
    expect( vsOutput.join( "" )).toMatch(
      /requires human kind classification/i
    );
  }
);
