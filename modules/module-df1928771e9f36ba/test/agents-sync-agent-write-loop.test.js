// @spec modules/module-df1928771e9f36ba/specs/agents-sync.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { AgentDir, fzMain } = require( "../scripts/agents-sync.js" );

const sDirScratch = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-agent-write-loop-" + process.pid
);
const sDirRoles = path.join( sDirScratch, "roles" );
const sDirHome = path.join( sDirScratch, "home" );
const sDirTarget = path.join( sDirScratch, "agents" );
const sDirClaude = path.join( sDirHome, ".claude", "agents" );
const sDirCodex = path.join( sDirHome, ".codex", "agents" );
const sFileRecord = ".concord-agents-sync.json";

const fWriteRoles = ( sAlpha, sBeta ) => {
  for( const [ sName, sText ] of [ [ "alpha", sAlpha ], [ "beta", sBeta ]]){
    fs.writeFileSync( path.join( sDirRoles, sName + ".md" ), sText );
    fs.writeFileSync(
      path.join( sDirRoles, sName + ".claude-frontmatter" ),
      "---\nname: " + sName + "\n---\n"
    );
    fs.writeFileSync(
      path.join( sDirRoles, sName + ".codex-frontmatter" ),
      'name = "' + sName + '"\ndescription = "' + sName + ' role"\n'
    );
  }
};

const fSetup = () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.mkdirSync( sDirHome, { recursive: true });
  fWriteRoles( "# Alpha\n", "# Beta\n" );
};

const faRun = () => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles", "--dir", "agents" ],
    sDirScratch,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
  );
  return { cExit, sStdout, sStderr };
};

const faRunDefaultDirs = () => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles" ],
    sDirScratch,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
  );
  return { cExit, sStdout, sStderr };
};

const fsState = ( sName ) => {
  const sPath = path.join( sDirTarget, sName );
  return {
    yBytes: fs.readFileSync( sPath ),
    dtmModified: fs.statSync( sPath ).mtimeMs
  };
};

const fsStateAt = ( sDir, sName ) => {
  const sPath = path.join( sDir, sName );
  return {
    yBytes: fs.readFileSync( sPath ),
    dtmModified: fs.statSync( sPath ).mtimeMs
  };
};

afterEach(() => fs.rmSync( sDirScratch, { recursive: true, force: true }));

// @proves s-8e60a5
/* {#it-fxe3d6} */ test( "writes changed agent files and leaves equal outputs untouched", () => {
  fSetup();
  expect( faRun().cExit ).toBe( 0 );
  const aBetaBefore = [ "beta.md", "beta.toml" ].map( fsState );
  const fOriginalWritten = AgentDir.prototype.fbWritten;
  const vsWritten = [];
  AgentDir.prototype.fbWritten = function( sName, y ){
    if( sName !== sFileRecord ){ vsWritten.push( sName );}
    return fOriginalWritten.call( this, sName, y );
  };
  let aRun;
  try{
    fWriteRoles( "# Alpha changed\n", "# Beta\n" );
    aRun = faRun();
  }
  finally{ AgentDir.prototype.fbWritten = fOriginalWritten;}

  expect( aRun.cExit ).toBe( 0 );
  expect( vsWritten ).toEqual([ "alpha.md", "alpha.toml" ]);
  expect( fs.readFileSync( path.join( sDirTarget, "alpha.md" ), "utf8" ))
    .toContain( "# Alpha changed" );
  expect([ "beta.md", "beta.toml" ].map( fsState )).toEqual( aBetaBefore );
});

// @proves s-d9mhcc
/* {#it-ng5z4f} */ test( "writes each record after its changed agent files", () => {
  fSetup();
  expect( faRunDefaultDirs().cExit ).toBe( 0 );
  fWriteRoles( "# Alpha changed\n", "# Beta changed\n" );
  const fOriginalWritten = AgentDir.prototype.fbWritten;
  const vaWrite = [];
  AgentDir.prototype.fbWritten = function( sName, y ){
    vaWrite.push({ sDir: this.sDir, sName });
    return fOriginalWritten.call( this, sName, y );
  };
  let aRun;
  try{ aRun = faRunDefaultDirs();}
  finally{ AgentDir.prototype.fbWritten = fOriginalWritten;}

  expect( aRun.cExit ).toBe( 0 );
  const vaRecord = vaWrite
    .map(( aWrite, nWrite ) => ({ ...aWrite, nWrite }))
    .filter(( aWrite ) => aWrite.sName === sFileRecord );
  expect( vaRecord.length ).toBeGreaterThan( 0 );
  for( const aRecord of vaRecord ){
    expect( vaWrite.slice( 0, aRecord.nWrite ).some(( aWrite ) => (
      aWrite.sDir === aRecord.sDir && aWrite.sName !== sFileRecord
    ))).toBe( true );
  }
});

// @proves s-i1uuvg
// @proves s-tgbh92
/* {#it-28vbwq} */ test( "reports a failed write and leaves later outputs unchanged", () => {
  fSetup();
  expect( faRun().cExit ).toBe( 0 );
  const aLaterBefore = [ "beta.toml", sFileRecord ].map( fsState );
  fWriteRoles( "# Alpha changed\n", "# Beta changed\n" );
  const fOriginalWritten = AgentDir.prototype.fbWritten;
  AgentDir.prototype.fbWritten = function( sName, y ){
    return sName === "beta.md" ? false : fOriginalWritten.call( this, sName, y );
  };
  let aRun;
  try{ aRun = faRun();}
  finally{ AgentDir.prototype.fbWritten = fOriginalWritten;}

  expect( aRun.cExit ).toBe( 3 );
  expect( aRun.sStdout ).toBe( "" );
  expect( aRun.sStderr ).toBe(
    "agents-sync: agents/beta.md needed a write that could not be made; "
      + "run agents-sync where the target directory is writable\n"
  );
  expect([ "beta.toml", sFileRecord ].map( fsState )).toEqual( aLaterBefore );
});

// @proves s-slivpi
// @proves s-i1uuvg
/* {#it-hbwj0v} */ test( "preflights the record file before creating any target output", () => {
  fSetup();
  const fOriginal = AgentDir.prototype.fsNameFailed;
  const vvaChecked = [];
  AgentDir.prototype.fsNameFailed = function( vaWrite ){
    const vsNames = vaWrite.map(( aWrite ) => aWrite.sName );
    vvaChecked.push( vsNames );
    return vsNames.includes( sFileRecord ) ? sFileRecord : null;
  };
  let aRun;
  try{ aRun = faRun();}
  finally{ AgentDir.prototype.fsNameFailed = fOriginal;}

  expect( aRun.cExit ).toBe( 3 );
  expect( aRun.sStdout ).toBe( "" );
  expect( aRun.sStderr ).toBe(
    "agents-sync: agents/" + sFileRecord
      + " needed a write that could not be made; run agents-sync where the "
      + "target directory is writable\n"
  );
  expect( vvaChecked.some(( vsNames ) => vsNames.includes( sFileRecord )))
    .toBe( true );
  expect( fs.readdirSync( sDirTarget )).toEqual([]);
});

// @proves s-d9mhcc
// @proves s-i1uuvg
// @proves s-tgbh92
/* {#it-phybnr} */ test( "writes agent files before records and stops after a record write fails", () => {
  fSetup();
  expect( faRunDefaultDirs().cExit ).toBe( 0 );
  const aRecordBefore = [ sDirClaude, sDirCodex ].map(( sDir ) => (
    fsStateAt( sDir, sFileRecord )
  ));
  fWriteRoles( "# Alpha changed\n", "# Beta changed\n" );

  const fOriginalWritten = AgentDir.prototype.fbWritten;
  const vaWrite = [];
  AgentDir.prototype.fbWritten = function( sName, y ){
    vaWrite.push({ sDir: this.sDir, sName });
    if( this.sDir === sDirClaude && sName === sFileRecord ){
      return false;
    }
    return fOriginalWritten.call( this, sName, y );
  };
  let aRun;
  try{ aRun = faRunDefaultDirs();}
  finally{ AgentDir.prototype.fbWritten = fOriginalWritten;}

  expect( aRun.cExit ).toBe( 3 );
  expect( aRun.sStdout ).toBe( "" );
  expect( aRun.sStderr ).toBe(
    "agents-sync: " + path.join( sDirClaude, sFileRecord )
      + " needed a write that could not be made; run agents-sync where the "
      + "target directory is writable\n"
  );
  const nFailedRecord = vaWrite.findIndex(( aWrite ) => (
    aWrite.sDir === sDirClaude && aWrite.sName === sFileRecord
  ));
  expect( nFailedRecord ).toBeGreaterThan( 0 );
  expect( vaWrite.slice( 0, nFailedRecord ).every(( aWrite ) => (
    aWrite.sName !== sFileRecord
  ))).toBe( true );
  expect( fsStateAt( sDirClaude, sFileRecord )).toEqual( aRecordBefore[ 0 ]);
  expect( fsStateAt( sDirCodex, sFileRecord )).toEqual( aRecordBefore[ 1 ]);
  expect( vaWrite.some(( aWrite, i ) => (
    i > nFailedRecord && aWrite.sName === sFileRecord
  ))).toBe( false );
});
