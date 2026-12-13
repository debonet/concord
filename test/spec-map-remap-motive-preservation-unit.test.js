"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/spec-map-index.js" );
const { faRemapOperation } = require( "../scripts/spec-map-remap.js" );
const aIndex = require( "../scripts/spec-map-index.js" );
const fzAssign = faRemapOperation( aIndex );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sRoot = path.join( __dirname, "..", "tmp", "spec-map-remap-motive-preservation" );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-68ab71
/* {#ut-v4j2pz} */ test( "remap strips parsed specification links without editing motive text", () => {
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: []
  });

  const sMotiveText = 'USER: "Keep s-abc123@1234567 exactly as written."';
  const sPathSpec = path.join( sRoot, "specs", "remap.md" );
  fs.writeFileSync( sPathSpec, [
    "# Remap",
    "",
    `* {#m-mot001} ${sMotiveText}`,
    "* {#s-abc123 <m-mot001} The target statement.",
    ""
  ].join( "\n" ));
  const sPathTest = path.join( sRoot, "test", "remap.test.js" );
  fs.writeFileSync( sPathTest,
    "// @proves s-abc123@1234567\n"
      + '/* {#it-v4j2pz} */ test( "legacy stamped link", () => {} );\n'
  );

  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect( fzAssign( aContext.reader, ( sText ) => vsOutput.push( sText ))).toBe( 0 );

  const sSpecAfter = fs.readFileSync( sPathSpec, "utf8" );
  expect( sSpecAfter ).toContain( `* {#m-mot001} ${sMotiveText}` );
  expect( sSpecAfter ).toContain( "s-abc123@1234567 exactly as written" );
  expect( fs.readFileSync( sPathTest, "utf8" )).toContain(
    "// @proves s-abc123\n"
  );
});
