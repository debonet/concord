"use strict";

const { faRecordsFor } = require( "../scripts/agents-sync-records.js" );

// @proves s-xleijr
/* {#ut-ra86bf} */ test( "plans are grouped under only their target directory", () => {
  const agentDirClaude = {
    sDir: "/agents/claude",
    faRecord: () => ({ aRecord: { "claude.md": "hash" }, bWell: true }),
    fyRead: () => Buffer.from( "claude record" )
  };
  const agentDirCodex = {
    sDir: "/agents/codex",
    faRecord: () => ({ aRecord: { "codex.toml": "hash" }, bWell: true }),
    fyRead: () => Buffer.from( "codex record" )
  };
  const aClaudePlan = { agentDir: agentDirClaude, sName: "claude.md" };
  const aCodexPlan = { agentDir: agentDirCodex, sName: "codex.toml" };

  expect( faRecordsFor(
    [ agentDirClaude, agentDirCodex ], [ aClaudePlan, aCodexPlan ]
  )).toEqual([
    {
      agentDir: agentDirClaude,
      aRead: { aRecord: { "claude.md": "hash" }, bWell: true },
      yOld: Buffer.from( "claude record" ),
      vaPlan: [ aClaudePlan ]
    },
    {
      agentDir: agentDirCodex,
      aRead: { aRecord: { "codex.toml": "hash" }, bWell: true },
      yOld: Buffer.from( "codex record" ),
      vaPlan: [ aCodexPlan ]
    }
  ]);
});
