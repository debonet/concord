"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @spec modules/agent-skill/specs/agent-skill.md
// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-ualukl
// @proves s-esozkg
// @proves s-veo7z2
/* {#it-igfuna} */ test( "init succeeds without a packaged or installed skill", () => {
  const sRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-no-skill-"
  ));
  const sPackageRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-package-no-skill-"
  ));
  try{
    fs.writeFileSync( path.join( sPackageRoot, "AGENTS.md" ), "# Concord\n" );
    fs.mkdirSync( path.join( sPackageRoot, "guidance", "concord-defaults" ), {
      recursive: true
    });
    fs.writeFileSync( path.join(
      sPackageRoot, "guidance", "concord-defaults", "modularity.md"
    ), "# Default guidance\n" );

    const cExit = fzMain( [], sRoot, () => {}, () => {}, {
      sPackageRoot,
      listFiles: () => [],
      spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
      bSkipHookInstall: true
    });

    expect( cExit ).toBe( 0 );
    expect( fs.existsSync( path.join( sRoot, "concord.json" ))).toBe( true );
    expect( fs.existsSync( path.join( sRoot, "AGENTS.md" ))).toBe( true );
    expect( fs.existsSync( path.join(
      sRoot, "guidance", "concord-defaults", "modularity.md"
    ))).toBe( true );
    expect( JSON.parse( fs.readFileSync(
      path.join( sRoot, "concord.json" ), "utf8"
    )).read_directories ).toEqual([ "." ]);
    expect( fs.existsSync( path.join(
      sRoot, ".agents", "skills", "concord", "SKILL.md"
    ))).toBe( false );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
    fs.rmSync( sPackageRoot, { recursive: true, force: true });
  }
});
