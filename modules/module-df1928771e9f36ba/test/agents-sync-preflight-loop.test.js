"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain, AgentDir } = require( "../scripts/agents-sync.js" );

const sDirScratch = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-preflight-loop-" + process.pid
);
const sDirRoles = path.join( sDirScratch, "roles" );
const sDirTarget = path.join( sDirScratch, "agents" );
const sDirHome = path.join( sDirScratch, "home" );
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

const fRun = () => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles", "--dir", "agents" ],
    sDirScratch,
    ( s ) => { sStdout += s; },
    ( s ) => { sStderr += s; },
    { HOME: sDirHome, CODEX_HOME: path.join( sDirHome, ".codex" ) }
  );
  return { cExit, sStdout, sStderr };
};

const fvsSnapshot = () => fs.readdirSync( sDirTarget ).sort().map(( sName ) => ({
  sName,
  bDirectory: fs.statSync( path.join( sDirTarget, sName )).isDirectory(),
  sBytes: fs.readFileSync( path.join( sDirTarget, sName )).toString( "base64" )
}));

afterAll(() => fs.rmSync( sDirScratch, { recursive: true, force: true }));

// @proves s-slivpi
// @proves s-i1uuvg
// @proves s-tgbh92
describe( "agents-sync output preflight loop", () => {
  /* {#it-2654fn} */ test( "checks later changed outputs before writing any earlier output", () => {
    fs.rmSync( sDirScratch, { recursive: true, force: true });
    fs.mkdirSync( sDirRoles, { recursive: true });
    fs.mkdirSync( sDirHome, { recursive: true });
    fWriteRoles( "# Alpha\n", "# Beta\n" );

    expect( fRun()).toEqual({
      cExit: 0,
      sStdout: "wrote agents/alpha.md\nwrote agents/alpha.toml\n"
        + "wrote agents/beta.md\nwrote agents/beta.toml\n",
      sStderr: ""
    });
    const aBefore = fvsSnapshot();
    fWriteRoles( "# Alpha changed\n", "# Beta changed\n" );

    const fOriginal = AgentDir.prototype.fsNameFailed;
    let vsChecked = [];
    AgentDir.prototype.fsNameFailed = function( vaWrite ){
      vsChecked = vaWrite.map(( aWrite ) => aWrite.sName );
      return vsChecked.includes( "beta.toml" ) ? "beta.toml" : null;
    };
    let aRun;
    try{ aRun = fRun();}
    finally{ AgentDir.prototype.fsNameFailed = fOriginal;}

    expect( vsChecked ).toEqual([
      "alpha.md", "alpha.toml", "beta.md", "beta.toml"
    ]);
    expect( aRun.cExit ).toBe( 3 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toBe(
      "agents-sync: agents/beta.toml needed a write that could not be made; "
        + "run agents-sync where the target directory is writable\n"
    );
    expect( fvsSnapshot()).toEqual( aBefore );
  });
});

// @proves s-8e60a5
// @proves s-i1uuvg
// @proves s-tgbh92
/* {#it-7emidj} */ test( "a changed role writes only its changed agent files", () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.mkdirSync( sDirHome, { recursive: true });
  fWriteRoles( "# Alpha\n", "# Beta\n" );

  expect( fRun().cExit ).toBe( 0 );
  const aBetaBefore = [ "beta.md", "beta.toml" ].map(( sName ) => ({
    yBytes: fs.readFileSync( path.join( sDirTarget, sName )),
    dtmModified: fs.statSync( path.join( sDirTarget, sName )).mtimeMs
  }));
  fWriteRoles( "# Alpha changed\n", "# Beta\n" );

  const aRun = fRun();
  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStdout ).toBe(
    "wrote agents/alpha.md\nwrote agents/alpha.toml\n"
      + "unchanged agents/beta.md\nunchanged agents/beta.toml\n"
  );
  expect([ "beta.md", "beta.toml" ].map(( sName ) => ({
    yBytes: fs.readFileSync( path.join( sDirTarget, sName )),
    dtmModified: fs.statSync( path.join( sDirTarget, sName )).mtimeMs
  }))).toEqual( aBetaBefore );

  const aBetaAfter = [ "beta.md", "beta.toml", sFileRecord ].map(( sName ) => ({
    sName,
    yBytes: fs.readFileSync( path.join( sDirTarget, sName )),
    dtmModified: fs.statSync( path.join( sDirTarget, sName )).mtimeMs
  }));
  fWriteRoles( "# Alpha failed write\n", "# Beta failed write\n" );
  const fOriginalWritten = AgentDir.prototype.fbWritten;
  AgentDir.prototype.fbWritten = function( sName, y ){
    return sName === "beta.md"
      ? false
      : fOriginalWritten.call( this, sName, y );
  };
  let aFailed;
  try{ aFailed = fRun();}
  finally{ AgentDir.prototype.fbWritten = fOriginalWritten;}

  expect( aFailed.cExit ).toBe( 3 );
  expect( aFailed.sStdout ).toBe( "" );
  expect( aFailed.sStderr ).toBe(
    "agents-sync: agents/beta.md needed a write that could not be made; "
      + "run agents-sync where the target directory is writable\n"
  );
  expect([ "beta.md", "beta.toml", sFileRecord ].map(( sName ) => ({
    sName,
    yBytes: fs.readFileSync( path.join( sDirTarget, sName )),
    dtmModified: fs.statSync( path.join( sDirTarget, sName )).mtimeMs
  }))).toEqual( aBetaAfter );
});
