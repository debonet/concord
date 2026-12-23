"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { fzMain } = require( "../scripts/concord-migrate.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-otio7w
// @proves s-wcdjwh
// @proves s-t6k1p8
/* {#ut-6irp21} */ test( "migrate owns split-parts and invokes its migration operation", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-split-dispatch-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fWriteConcord( sRoot, {
      name: "Split dispatch fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: [],
      record_file: "test/interactive-passes.jsonl"
    });
    const sPathSpec = path.join( sRoot, "specs", "plain.md" );
    const sBefore = "# Plain spec\n\n* {#s-plain1 <arch parts=left,right} A behavior.\n";
    fs.writeFileSync( sPathSpec, sBefore );

    const fWrite = jest.fn();
    const fWriteErr = jest.fn();

    expect( fzMain([ "--split-parts" ], sRoot, fWrite, fWriteErr )).toBe( 0 );
    expect( fWrite ).toHaveBeenCalledTimes( 1 );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toMatch(
      /^specs\/plain\.md:4\s+s-[a-z0-9]{6}\s+s-plain1\s+left\n/m
    );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toMatch(
      /^specs\/plain\.md:5\s+s-[a-z0-9]{6}\s+s-plain1\s+right\n/m
    );
    expect( fWriteErr ).toHaveBeenCalledTimes( 1 );
    expect( fWriteErr ).toHaveBeenCalledWith( "" );
    const sAfter = fs.readFileSync( sPathSpec, "utf8" );
    expect( sAfter ).not.toBe( sBefore );
    expect( sAfter ).toContain( "{#s-plain1 <arch} A behavior." );
    expect( sAfter ).toMatch( /surface=left/ );
    expect( sAfter ).toMatch( /surface=right/ );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-otio7w
// @proves s-1k8w4c
/* {#ut-36yrb0} */ test( "migrate dispatches split-parts through its migration operation", () => {
  const sPathScript = path.join( sDirRepo, "modules/concord-core/scripts/concord-migrate.js" );
  const sSource = fs.readFileSync( sPathScript, "utf8" );
  const aModule = { exports: {} };
  const aReader = { name: "fixture reader" };
  let aCall = null;
  let sOut = "";
  let sErr = "";
  const fzSplitParts = ( ...aArgs ) => {
    aCall = aArgs;
    aArgs[ 1 ]( "split result\n" );
    aArgs[ 2 ]( "split warning\n" );
    return 7;
  };

  vm.runInNewContext( sSource, {
        __dirname: path.join( sDirRepo, "modules/concord-core/scripts" ),
    module: aModule,
    require: ( sRequest ) => {
      if( sRequest === "fs" ){ return fs; }
      if( sRequest === "path" ){ return path; }
      if( sRequest === "../../project-index/scripts/project-relationship-context.js" ){
        return { faContextModel: () => ({ sProblem: null, reader: aReader }) };
      }
      if( sRequest === "./artifact-split-parts.js" ){
        return { faSplitParts: () => ({ fzSplitParts }) };
      }
      if( sRequest === "./specification-integrity.js" ){
        return { faSpecificationIntegrity: () => ({}) };
      }
      if( sRequest === "./specification-integrity-writer.js" ){
        return { fzWriteSpecificationIntegrity: () => {} };
      }
      if( sRequest === "./motive-hash-migration.js" ){
        return { faStripMotiveHashes: () => ({ cFiles: 0, cReferences: 0 }) };
      }
      if( sRequest === "./module-directory-migration.js" ){
        return { faModuleDirectoryMigrationPlan: () => ({ vaIssue: [], bNoop: true }),
          fzApplyModuleDirectoryMigration: () => 0 };
      }
      if( sRequest === "./artifact-id-minting.js" ){
        return require( "../../artifact-model/scripts/artifact-id-minting.js" );
      }
      if( sRequest === "./project-source-reader.js" ){
        return require( "../../project-index/scripts/project-source-reader.js" );
      }
      if( sRequest === "./artifact-text-identity.js" ){
        return require( "../../artifact-model/scripts/artifact-text-identity.js" );
      }
      if( sRequest === "./source-text-utilities.js" ){
        return require( "../../artifact-model/scripts/source-text-utilities.js" );
      }
      if( sRequest === "./artifact-markdown-structure.js" ){
        return require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
      }
      throw new Error( "unexpected module: " + sRequest );
    }
  }, { filename: sPathScript });
  expect( sSource ).toContain( 'require( "./artifact-split-parts.js" )' );
  expect( sSource ).not.toContain( 'require( "./artifact-migrations.js" )' );

  const nExit = aModule.exports.fzMain(
    [ "--split-parts" ], "/project", ( s ) => { sOut += s; },
    ( s ) => { sErr += s; }
  );
  expect( nExit ).toBe( 7 );
  expect( aCall[ 0 ] ).toBe( aReader );
  expect( sOut ).toBe( "split result\n" );
  expect( sErr ).toBe( "split warning\n" );

  sErr = "";
  expect( aModule.exports.fzMain(
    [ "--unknown" ], "/project", () => {}, ( s ) => { sErr += s; }
  )).toBe( 2 );
  expect( sErr ).toMatch( /^usage: concord migrate / );
});
