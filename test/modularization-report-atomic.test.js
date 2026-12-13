"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzWriteJsonAtomic }
  = require( "../scripts/modularization.js" );

// @proves s-owsy86
/* {#ut-qs8m2u} */ test( "a failed atomic report replacement preserves the prior report", () => {
  const sRoot = path.join(
    __dirname, "..", "tmp", "modularization-atomic-unit-" + process.pid
  );
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
  const sPath = path.join( sRoot, "report.json" );
  fs.writeFileSync( sPath, "{\"version\":1}\n" );
  const fRename = fs.renameSync;
  try{
    fs.renameSync = () => { throw new Error( "interrupted replacement" ); };

    expect(() => fzWriteJsonAtomic( sRoot, "report.json", { version: 2 }))
      .toThrow( "interrupted replacement" );
    expect( fs.readFileSync( sPath, "utf8" )).toBe( "{\"version\":1}\n" );
  }
  finally{
    fs.renameSync = fRename;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
