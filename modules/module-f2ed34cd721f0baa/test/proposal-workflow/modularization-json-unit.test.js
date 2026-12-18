"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzWriteJsonAtomic } = require( "../../scripts/modularization-json.js" );

const sRoot = path.join( __dirname, "../../../../tmp",
  `concord-proposal-json-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-q9m2vx
/* {#ut-6ru5q2} */ test( "a failed atomic decision write preserves the last complete record", () => {
  const sRelative = ".concord/module-proposal-decisions/current.json";
  const sPath = path.join( sRoot, sRelative );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, "previous complete record\n" );
  const fRename = fs.renameSync;
  fs.renameSync = () => { throw new Error( "simulated rename failure" ); };
  try{
    expect(() => fzWriteJsonAtomic( sRoot, sRelative, { version: 2 }))
      .toThrow( "simulated rename failure" );
  }
  finally{ fs.renameSync = fRename; }

  expect( fs.readFileSync( sPath, "utf8" )).toBe( "previous complete record\n" );
  expect( fs.readdirSync( path.dirname( sPath ))).toEqual([ "current.json" ]);
});
