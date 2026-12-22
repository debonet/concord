"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../project-index/scripts/project-relationship-context.js" );
const { faRemapOperation } = require( "../scripts/artifact-remapping.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const { fzAssign } = faRemapOperation();
const sRoot = path.join( __dirname, "../../../tmp/remap-motive-integrity-unit" );
const sMotivePath = path.join( sRoot, "intent", "change.md" );
const sLedgerPath = path.join( sRoot, ".concord", "motive-hashes.json" );

const fCreateProject = ( sText = "Original human intent." ) => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.dirname( sMotivePath ), { recursive: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ], intent_directories: [ "intent" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "intent", "test" ],
    ignored_directories: []
  });
  fs.writeFileSync( path.join( sRoot, "specs", "behavior.md" ),
    "# Behavior\n\n* {#s-rem001} A remap fixture.\n" );
  fs.writeFileSync( sMotivePath, `* {#m-abc123} ${sText}\n` );
};

const fRunRemap = () => {
  const aContext = faContextModel( sRoot );
  if( aContext.sProblem !== null ){
    throw new Error( aContext.sProblem );
  }
  const vsOutput = [];
  const nExit = fzAssign( aContext.reader, ( s ) => vsOutput.push( s ));
  return { nExit, sOutput: vsOutput.join( "" ) };
};

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-moti04
// @proves s-motv04
/* {#ut-mrq20x} */ test( "remap records, preserves, and retires motive hashes", () => {
  fCreateProject();

  expect( fRunRemap().nExit ).toBe( 0 );
  const aInitial = JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ));
  const aInitialMotive = aInitial.motives[ "m-abc123" ];
  expect( aInitialMotive ).toMatchObject({ status: "active" });
  expect( aInitialMotive.hash ).toMatch( /^[0-9a-f]{64}$/ );

  expect( fRunRemap().nExit ).toBe( 0 );
  const aRepeated = JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ));
  expect( aRepeated.motives[ "m-abc123" ]).toEqual( aInitialMotive );

  fs.rmSync( sMotivePath );
  expect( fRunRemap().nExit ).toBe( 0 );
  const aRetired = JSON.parse( fs.readFileSync( sLedgerPath, "utf8" ));
  expect( aRetired.motives[ "m-abc123" ]).toEqual({
    ...aInitialMotive, status: "retired"
  });
});

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @spec modules/module-df1928771e9f36ba/specs/specification-integrity.md
// @spec modules/module-df1928771e9f36ba/specs/motive-integrity.md
// @proves s-moti06
// @proves s-motv06
// @proves s-8cqm52
// @proves s-mx8jeo
/* {#ut-1kt1tj} */ test( "remap refuses integrity changes before and after identity writes", () => {
  fCreateProject();
  expect( fRunRemap().nExit ).toBe( 0 );
  const sLedgerBeforeEdit = fs.readFileSync( sLedgerPath, "utf8" );

  fs.writeFileSync( sMotivePath, "* {#m-abc123} Changed human intent.\n" );
  const aContext = faContextModel( sRoot );
  expect( aContext.sProblem ).toBe( null );
  const vsOutput = [];
  expect(() => fzAssign( aContext.reader, ( s ) => vsOutput.push( s )))
    .toThrow( /immutable motive #m-abc123/ );
  expect( vsOutput ).toEqual([]);
  expect( fs.readFileSync( sLedgerPath, "utf8" )).toBe( sLedgerBeforeEdit );

  fCreateProject();
  expect( fRunRemap().nExit ).toBe( 0 );
  const sSpecPath = path.join( sRoot, "specs", "behavior.md" );
  fs.appendFileSync( sSpecPath, "* {#s-?new001} A new statement.\n" );
  const aSpecContext = faContextModel( sRoot );
  const fWriteSpec = aSpecContext.reader.fWriteText.bind( aSpecContext.reader );
  aSpecContext.reader.fWriteText = ( sPath, sText ) => {
    fWriteSpec( sPath, sText );
    if( sPath === "specs/behavior.md" ){
      const sWritten = fs.readFileSync( sSpecPath, "utf8" );
      fs.writeFileSync( sSpecPath,
        sWritten.replace( "A remap fixture.", "Changed during remap." ));
    }
  };
  expect(() => fzAssign( aSpecContext.reader, () => {} ))
    .toThrow( /immutable specification #s-rem001 has changed/ );

  fCreateProject();
  expect( fRunRemap().nExit ).toBe( 0 );
  fs.appendFileSync( sSpecPath, "* {#s-?new002} Another new statement.\n" );
  const aMotiveContext = faContextModel( sRoot );
  const fWriteMotiveSpec = aMotiveContext.reader.fWriteText.bind(
    aMotiveContext.reader
  );
  aMotiveContext.reader.fWriteText = ( sPath, sText ) => {
    fWriteMotiveSpec( sPath, sText );
    if( sPath === "specs/behavior.md" ){
      fs.writeFileSync( sMotivePath, "* {#m-abc123} Changed during remap.\n" );
    }
  };
  expect(() => fzAssign( aMotiveContext.reader, () => {} ))
    .toThrow( /immutable motive #m-abc123/ );
});
