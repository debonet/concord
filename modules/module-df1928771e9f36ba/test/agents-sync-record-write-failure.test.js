"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

const sDirScratch = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-record-write-" + process.pid
);
const sDirRoles = path.join( sDirScratch, "roles" );
const sDirHome = path.join( sDirScratch, "home" );
const sRecord = ".concord-agents-sync.json";
const sRoles = [ "--roles", "roles" ];

const fWriteRoles = ( sText ) => {
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), sText );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ),
    "---\nname: alpha\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha role"\n'
  );
};

const fzRun = ( fWrite, fWriteErr ) => fzMain(
  sRoles, sDirScratch, fWrite, fWriteErr,
  { HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
);

afterAll(() => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
});

// @proves s-d9mhcc
// @proves s-i1uuvg
// @proves s-tgbh92
/* {#it-fdle6e} */ test( "a failed record write reports its path after agent writes and leaves the later record untouched", () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirHome, { recursive: true });
  fWriteRoles( "# Alpha\n" );

  const vaInitialError = [];
  expect( fzRun( () => {}, ( s ) => vaInitialError.push( s ))).toBe( 0 );
  expect( vaInitialError ).toEqual([]);

  fWriteRoles( "# Alpha changed\n" );
  const sDirClaude = path.join( sDirHome, ".claude", "agents" );
  const sDirCodex = path.join( sDirHome, ".codex", "agents" );
  const sClaudeRecord = path.join( sDirClaude, sRecord );
  const sCodexRecord = path.join( sDirCodex, sRecord );
  const yCodexRecordBefore = fs.readFileSync( sCodexRecord );
  const vsWrite = [];
  const fsWriteFileSyncOriginal = fs.writeFileSync;
  fs.writeFileSync = function( sPath, ...vaArg ){
    const sResolved = path.resolve( sPath );
    vsWrite.push( sResolved );
    if( sResolved === sClaudeRecord ){
      throw new Error( "simulated record write failure" );
    }
    return fsWriteFileSyncOriginal.call( this, sPath, ...vaArg );
  };

  let sStdout = "", sStderr = "", cExit;
  try{
    cExit = fzRun(
      ( s ) => { sStdout += s; },
      ( s ) => { sStderr += s; }
    );
  }
  finally{ fs.writeFileSync = fsWriteFileSyncOriginal;}

  expect( cExit ).toBe( 3 );
  expect( sStdout ).toBe( "" );
  const vsError = sStderr.split( "\n" ).filter( Boolean );
  expect( vsError ).toHaveLength( 1 );
  expect( vsError[ 0 ]).toContain( sRecord );
  expect( vsError[ 0 ]).toContain( "agents-sync" );
  expect( vsError[ 0 ]).toContain( "needed a write that could not be made" );
  expect( vsError[ 0 ]).toContain( "writable" );

  const nRecordWrite = vsWrite.indexOf( sClaudeRecord );
  expect( nRecordWrite ).toBeGreaterThan( 0 );
  expect( vsWrite.indexOf( path.join( sDirClaude, "alpha.md" )))
    .toBeLessThan( nRecordWrite );
  expect( vsWrite.indexOf( path.join( sDirCodex, "alpha.toml" )))
    .toBeLessThan( nRecordWrite );
  expect( vsWrite ).not.toContain( sCodexRecord );
  expect( fs.readFileSync( sCodexRecord )).toEqual( yCodexRecordBefore );
});
