"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { AgentDir } = require( "../scripts/agents-sync-target-directory.js" );
const { fbRecordWell, fsSha } = require( "../scripts/agents-sync-records.js" );
const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-uh951k
/* {#ut-ah4a7g} */ test( "fbRecordWell accepts only object values with lowercase SHA-256 hashes", () => {
  expect( fbRecordWell({ "alpha.md": "a".repeat( 64 ) })).toBe( true );
  expect( fbRecordWell({})).toBe( true );
  expect( fbRecordWell( null )).toBe( false );
  expect( fbRecordWell([])).toBe( false );
  expect( fbRecordWell({ "alpha.md": "A".repeat( 64 ) })).toBe( false );
  expect( fbRecordWell({ "alpha.md": "a".repeat( 63 ) })).toBe( false );
  expect( fbRecordWell({ "alpha.md": 7 })).toBe( false );
});

// @proves s-5c2csd
/* {#ut-gocwyo} */ test( "fsSha returns the lowercase SHA-256 of the exact bytes", () => {
  expect( fsSha( Buffer.from( "abc", "utf8" ))).toBe(
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
  );
});

// @proves s-kn4es1
/* {#ut-dywp5t} */ test( "AgentDir reads only a valid record file", () => {
  const sDirScratch = path.join( sDirRepo, "tmp", "agents-sync-record-" + process.pid );
  const sDirTarget = path.join( sDirScratch, "agents" );
  const sPathRecord = path.join( sDirTarget, ".concord-agents-sync.json" );
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirTarget, { recursive: true });
  try{
    const sHash = "a".repeat( 64 );
    fs.writeFileSync( sPathRecord, JSON.stringify({ "alpha.md": sHash }));
    const aDir = new AgentDir( "agents", sDirScratch );
    expect( aDir.faRecord()).toEqual({
      aRecord: { "alpha.md": sHash }, bWell: true
    });

    const vsBadRecord = [
      "not JSON",
      "null",
      "[]",
      JSON.stringify({ "alpha.md": "A".repeat( 64 ) }),
      JSON.stringify({ "alpha.md": "a".repeat( 63 ) }),
      JSON.stringify({ "alpha.md": 7 })
    ];
    vsBadRecord.forEach(( sRecord ) => {
      fs.writeFileSync( sPathRecord, sRecord );
      expect( aDir.faRecord()).toEqual({ aRecord: {}, bWell: false });
    });
  }
  finally{ fs.rmSync( sDirScratch, { recursive: true, force: true });}
});
