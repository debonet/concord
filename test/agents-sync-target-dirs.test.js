"use strict";

const { AgentDir, faAgentDirs } = require( "../scripts/agents-sync-target-directory.js" );
const { faRecordsFor } = require( "../scripts/agents-sync-records.js" );

// @proves s-6y1g40
/* {#ut-9nh2py} */ test( "target directories include each distinct agent tool destination once", () => {
  const agentDirClaude = new AgentDir( "claude", "/project" );
  const agentDirCodex = new AgentDir( "codex", "/project" );
  const agentDirShared = new AgentDir( "shared", "/project" );

  expect( faAgentDirs( agentDirClaude, agentDirCodex )).toEqual([
    agentDirClaude, agentDirCodex
  ]);
  expect( faAgentDirs( agentDirShared, agentDirShared )).toEqual([
    agentDirShared
  ]);
});

// @proves s-xleijr
/* {#ut-qupm12} */ test( "records keep each tool's plans and record data with that tool", () => {
  const aClaudeRecord = { aRecord: { "alpha.md": "claude-hash" }};
  const aCodexRecord = { aRecord: { "alpha.toml": "codex-hash" }};
  const yClaudeOld = Buffer.from( "claude record" );
  const yCodexOld = Buffer.from( "codex record" );
  const agentDirClaude = {
    sDir: "claude",
    faRecord: () => aClaudeRecord,
    fyRead: () => yClaudeOld
  };
  const agentDirCodex = {
    sDir: "codex",
    faRecord: () => aCodexRecord,
    fyRead: () => yCodexOld
  };
  const vaPlan = [
    { agentDir: agentDirClaude, sName: "alpha.md" },
    { agentDir: agentDirCodex, sName: "alpha.toml" }
  ];

  expect( faRecordsFor([ agentDirClaude, agentDirCodex ], vaPlan )).toEqual([
    {
      agentDir: agentDirClaude,
      aRead: aClaudeRecord,
      yOld: yClaudeOld,
      vaPlan: [ vaPlan[ 0 ]]
    },
    {
      agentDir: agentDirCodex,
      aRead: aCodexRecord,
      yOld: yCodexOld,
      vaPlan: [ vaPlan[ 1 ]]
    }
  ]);
});
