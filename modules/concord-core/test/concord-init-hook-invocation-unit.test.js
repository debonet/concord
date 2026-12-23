"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-ael0sz
// @proves s-c5mcfp
/* {#ut-v4p918} */ test( "init installs the hook after setup writes and returns success", () => {
  const sRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-hook-success-unit-"
  ));
  const vsWritten = [];
  let vsWrittenAtSpawn;
  let vaSpawn;
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "hook-success-unit-fixture", scripts: { test: "node test.js" }
    }) + "\n" );

    const cExit = fzMain(
      [], sRoot, () => {}, () => {}, {
        sPackageRoot: sDirRepo,
        listFiles: () => [],
        writeFileSync: ( ...vaArgs ) => { vsWritten.push( vaArgs[ 0 ]);},
        spawnSync: ( ...vaArgs ) => {
          vaSpawn = vaArgs;
          vsWrittenAtSpawn = [ ...vsWritten ];
          return { status: 0, stdout: "hook installed\n", stderr: "" };
        }
      }
    );

    expect( cExit ).toBe( 0 );
    expect( vsWrittenAtSpawn ).toContain( path.join( sRoot, "concord.json" ));
    expect( vsWrittenAtSpawn ).toContain( path.join( sRoot, "package.json" ));
    expect( vaSpawn ).toEqual([
      process.execPath,
      [ path.join( sDirRepo, "bin", "concord" ), "concord-hook", "install" ],
      { cwd: sRoot, encoding: "utf8" }
    ]);
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
