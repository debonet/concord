"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/agents-sync.js" );

// @proves s-dvkjf9
/* {#ut-lg6c8h} */ test( "fzMain resolves relative roles from its supplied working directory without reading concord.json", () => {
  const sTemp = fs.mkdtempSync(
    path.join( __dirname, "..", "tmp", "agents-sync-relative-roles-" )
  );
  const sWork = path.join( sTemp, "work" );
  const sRoles = path.join( sWork, "roles" );
  const sTarget = path.join( sTemp, "agents" );
  fs.mkdirSync( sRoles, { recursive: true });
  fs.writeFileSync( path.join( sWork, "concord.json" ), "{ invalid" );
  fs.writeFileSync( path.join( sRoles, "alpha.md" ), "# Alpha\n" );
  fs.writeFileSync(
    path.join( sRoles, "alpha.claude-frontmatter" ),
    "---\nname: alpha\n---\n"
  );
  fs.writeFileSync(
    path.join( sRoles, "alpha.codex-frontmatter" ),
    'name = "alpha"\ndescription = "Alpha"\n'
  );
  let sStdout = "", sStderr = "";

  try{
    const cExit = fzMain(
      [ "--roles", "roles", "--dir", sTarget ],
      sWork,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; },
      { HOME: sTemp, CODEX_HOME: path.join( sTemp, ".codex" ) }
    );

    expect( cExit ).toBe( 0 );
    expect( sStderr ).toBe( "" );
    expect( fs.readFileSync( path.join( sTarget, "alpha.md" ), "utf8" ))
      .toBe( "---\nname: alpha\n---\n# Alpha\n" );
    expect( fs.readFileSync( path.join( sTarget, "alpha.toml" ), "utf8" ))
      .toContain( 'developer_instructions = "# Alpha\\n"' );
  } finally{
    fs.rmSync( sTemp, { recursive: true, force: true });
  }
});
