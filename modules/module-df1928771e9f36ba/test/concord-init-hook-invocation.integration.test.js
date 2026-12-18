"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @proves s-ael0sz
// @proves s-c5mcfp
/* {#it-zdrbid} */ test( "init invokes the hook installer after writing setup", () => {
  const sRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-hook-invocation-"
  ));
  const vsWritten = [];
  let vaSpawn;
  let vsWrittenAtSpawn;
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "hook-invocation-fixture", scripts: { test: "node test.js" }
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
    expect( vsWritten ).toContain( path.join( sRoot, "concord.json" ));
    expect( vsWritten ).toContain( path.join( sRoot, "package.json" ));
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

// @proves s-ael0sz
// @proves s-c5mcfp
/* {#it-gc5bsa} */ test( "init returns success after invoking a successful hook installer", () => {
  const sRoot = fs.mkdtempSync( path.join(
    sDirRepo, "tmp", "concord-init-hook-success-unit-"
  ));
  const vsWritten = [];
  let vaSpawn;
  let vsWrittenAtSpawn;
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "hook-success-fixture", scripts: { test: "node test.js" }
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

    expect( vsWrittenAtSpawn ).toContain( path.join( sRoot, "concord.json" ));
    expect( vsWrittenAtSpawn ).toContain( path.join( sRoot, "package.json" ));
    expect( vaSpawn ).toEqual([
      process.execPath,
      [ path.join( sDirRepo, "bin", "concord" ), "concord-hook", "install" ],
      { cwd: sRoot, encoding: "utf8" }
    ]);
    expect( cExit ).toBe( 0 );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
