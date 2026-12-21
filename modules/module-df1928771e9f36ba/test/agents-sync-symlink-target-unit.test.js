"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { AgentDir } = require( "../scripts/agents-sync-target-directory.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-s0yl79
/* {#ut-92ks1w} */ test( "a planned output symlink to a directory is unavailable", () => {
  const sScratch = fs.mkdtempSync( path.join( sDirRepo, "tmp", "agents-sync-symlink-" ));
  const sDirectory = path.join( sScratch, "target-directory" );
  const sAgents = path.join( sScratch, "agents" );
  const sLink = path.join( sAgents, "output.md" );
  try{
    fs.mkdirSync( sDirectory );
    fs.mkdirSync( sAgents );
    fs.symlinkSync( sDirectory, sLink );
    const agentDir = new AgentDir( "agents", sScratch );
    expect( agentDir.fsNameFailed([{ sName: "output.md" }])).toBe( "output.md" );
    expect( fs.lstatSync( sLink ).isSymbolicLink()).toBe( true );
    expect( fs.statSync( sLink ).isDirectory()).toBe( true );
  } finally{
    fs.rmSync( sScratch, { recursive: true, force: true });
  }
});
