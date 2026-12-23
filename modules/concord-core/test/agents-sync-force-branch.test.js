"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

const sDirTemp = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "agents-sync-force-branch-" + process.pid
);
const sDirRoles = path.join( sDirTemp, "roles" );
const sDirTarget = path.join( sDirTemp, "agents" );
const fWriteRoles = () => {
  fs.mkdirSync( sDirRoles, { recursive: true });
  fs.writeFileSync( path.join( sDirRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.claude-frontmatter" ), "---\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha"\n'
  );
  fs.writeFileSync( path.join( sDirRoles, "beta.md" ), "# Beta\n" );
  fs.writeFileSync(
    path.join( sDirRoles, "beta.claude-frontmatter" ), "---\n---\n"
  );
  fs.writeFileSync(
    path.join( sDirRoles, "beta.codex-frontmatter" ),
    'name = "beta"\ndescription = "Beta"\n'
  );
};
const fRun = ( vsArg ) => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--roles", "roles", "--dir", "agents" ].concat( vsArg ),
    sDirTemp,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { HOME: sDirTemp, CODEX_HOME: path.join( sDirTemp, ".codex" ) }
  );
  return { cExit, sStdout, sStderr };
};

// @proves s-s3gn1s
/* {#it-k8vfuk} */ test( "--force bypasses an edited-file refusal but writes only changed bytes", () => {
  fs.rmSync( sDirTemp, { recursive: true, force: true });
  fs.mkdirSync( sDirTarget, { recursive: true });
  fWriteRoles();
  expect( fRun([]).cExit ).toBe( 0 );

  const sPathAlpha = path.join( sDirTarget, "alpha.md" );
  const sPathBeta = path.join( sDirTarget, "beta.md" );
  const nsBetaBefore = fs.statSync( sPathBeta, { bigint: true }).mtimeNs;
  fs.writeFileSync( sPathAlpha, "edited by a person\n" );

  const aRun = fRun([ "--force" ]);

  expect( aRun.cExit ).toBe( 0 );
  expect( aRun.sStderr ).toBe( "" );
  expect( aRun.sStdout ).toContain( "wrote agents/alpha.md\n" );
  expect( aRun.sStdout ).toContain( "unchanged agents/beta.md\n" );
  expect( fs.readFileSync( sPathAlpha, "utf8" )).toBe( "---\n---\n# Alpha\n" );
  expect( fs.statSync( sPathBeta, { bigint: true }).mtimeNs ).toBe( nsBetaBefore );
});

afterAll(() => fs.rmSync( sDirTemp, { recursive: true, force: true }));
