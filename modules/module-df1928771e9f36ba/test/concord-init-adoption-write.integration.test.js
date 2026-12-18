"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @proves s-tyykqo
/* {#it-4j3zda} */ test( "init writes the canonical adoption line when AGENTS.md is absent", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "concord-init-adoption-write-" ));
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "adoption-write-fixture", scripts: { test: "node test.js" }
    }) + "\n" );

    let sOut = "", sErr = "";
    const cExit = fzMain(
      [], sRoot,
      ( s ) => { sOut += s; },
      ( s ) => { sErr += s; },
      {
        sPackageRoot: sDirRepo,
        listFiles: () => [],
        spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
        bSkipHookInstall: true
      }
    );

    const sAdoption = `Read @${path.join( sDirRepo, "AGENTS.md" )} before any other work; `
      + "this project uses Concord.";
    expect( cExit ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( sOut ).toContain( "created AGENTS.md adoption line" );
    expect( fs.readFileSync( path.join( sRoot, "AGENTS.md" ), "utf8" )).toBe(
      sAdoption + "\n"
    );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-tyykqo
/* {#it-8u63tc} */ test( "init writes the canonical adoption line to the root AGENTS.md", () => {
  const sRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-adoption-output-"
  ));
  const vaWritten = [];
  try{
    const cExit = fzMain(
      [], sRoot, () => {}, () => {}, {
        sPackageRoot: sDirRepo,
        listFiles: () => [],
        spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
        bSkipHookInstall: true,
        writeFileSync: ( sPath, sText ) => {
          vaWritten.push([ sPath, sText ]);
        }
      }
    );
    const sAdoption = `Read @${path.join( sDirRepo, "AGENTS.md" )} before any other work; `
      + "this project uses Concord.";
    expect( cExit ).toBe( 0 );
    expect( vaWritten ).toContainEqual([
      path.join( sRoot, "AGENTS.md" ), sAdoption + "\n"
    ]);
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
