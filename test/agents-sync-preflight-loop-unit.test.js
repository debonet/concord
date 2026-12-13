"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain, AgentDir } = require( "../scripts/agents-sync.js" );

const sDirScratch = path.join(
  __dirname, "..", "tmp", "agents-sync-preflight-loop-unit-" + process.pid
);
const sDirRoles = path.join( sDirScratch, "roles" );
const sDirTarget = path.join( sDirScratch, "agents" );
const sDirHome = path.join( sDirScratch, "home" );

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

// @proves s-i1uuvg
// @proves s-slivpi
// @proves s-tgbh92
/* {#ut-i96rpa} */ test( "preflights all outputs and preserves them when a write is refused", () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.mkdirSync( sDirHome, { recursive: true });
  fWriteRoles( "# Alpha\n", "# Beta\n" );
  expect( fRun().cExit ).toBe( 0 );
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
