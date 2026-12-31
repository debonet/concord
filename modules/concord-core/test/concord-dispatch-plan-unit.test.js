"use strict";

const assert = require( "assert" );
const { faDispatchPlan, asCommands, fsBinaryForCommand } = require(
  "../scripts/concord-command-dispatch.js"
);
const aDispatchDependencies = { asCommands, fsBinaryForCommand };

// @------

// @proves s-p0iqya
// @proves s-4pyvbb
// @proves s-4ebxr3
// @proves s-c3vnno
// @proves s-dsbbn8
// @proves s-y7klju
// @proves s-wcdjwh
// @proves s-jsdtad
// @proves s-39o0xv
// @proves s-9r4b2q
// @proves s-t6k1p8
// @proves s-6o60ol
// @proves s-v3qk8m
// @proves s-mig028
// @proves s-887d80
// @proves s-r4h8n2
// @proves s-gl6mlh
// @proves s-huhbqr
// @proves s-e1v6q4
// @proves s-6c212e
/* {#ut-yhce70} */ test( "plans canonical utility and migration dispatch paths", () => {
  const sDirBin = "/package/bin";
  const aCases = [
    { args: [ "migrate" ], path: "/package/bin/concord-migrate", forward: [] },
    { args: [ "agents-sync" ], path: "/package/bin/agents-sync", forward: [] },
    { args: [ "concord-hook" ], path: "/package/bin/concord-hook", forward: [] },
    { args: [ "migrate", "--split-parts" ], path: "/package/bin/concord-migrate",
      forward: [ "--split-parts" ] },
    { args: [ "migrate", "--split-parts", "unexpected" ],
      path: "/package/bin/concord-migrate",
      forward: [ "--split-parts", "unexpected" ] },
    { args: [ "migrate", "strip-motive-hashes" ],
      path: "/package/bin/concord-migrate",
      forward: [ "--strip-motive-hashes" ] },
    { args: [ "migrate", "module-directories", "--apply" ],
      path: "/package/bin/concord-migrate",
      forward: [ "--module-directories", "--apply" ] },
    { args: [ "migrate", "link-refine", "--next", "--shard", "1/2" ],
      path: "/package/bin/link-refine",
      forward: [ "--next", "--shard", "1/2" ] },
    { args: [ "migrate", "test-refine", "--count" ],
      path: "/package/bin/test-refine", forward: [ "--count" ] },
    { args: [ "test-refine", "--count" ],
      path: "/package/bin/test-refine", forward: [ "--count" ] },
    { args: [ "link-propose", "--tested-by" ],
      path: "/package/bin/link-propose", forward: [ "--tested-by" ] },
    { args: [ "get", "#s-abc123", "#m-def456" ],
      path: "/package/modules/concord-core/scripts/tag-retrieval.js",
      forward: [ "get", "#s-abc123", "#m-def456" ] },
    { args: [ "find", "#s-abc123" ],
      path: "/package/modules/concord-core/scripts/tag-retrieval.js",
      forward: [ "find", "#s-abc123" ] },
    { args: [ "query", "--guidance", "--for", "fixer" ],
      path: "/package/bin/query", forward: [ "--guidance", "--for", "fixer" ] },
    { args: [ "diagnostics", "specs/build.md" ],
      path: "/package/bin/diagnostics", forward: [ "specs/build.md" ] },
    { args: [ "validate" ], path: "/package/bin/validate", forward: [] },
    { args: [ "move", "#s-abc123", "specs/new.md" ],
      path: "/package/bin/concord-move",
      forward: [ "#s-abc123", "specs/new.md" ] },
    { args: [ "propose-modules", "--prompt" ],
      path: "/package/bin/propose-modules", forward: [ "--prompt" ] },
    { args: [ "validate-modules" ],
      path: "/package/bin/validate-modules", forward: [] },
    { args: [ "modules", "rename", "module-aaaaaaaaaaaaaaaa", "New Name" ],
      path: "/package/bin/modules",
      forward: [ "rename", "module-aaaaaaaaaaaaaaaa", "New Name" ] },
    { args: [ "spec-coverage" ], path: "/package/bin/spec-coverage", forward: [] },
    { args: [ "remap", "--check" ], path: "/package/bin/remap",
      forward: [ "--check" ] },
    { args: [ "clean" ], path: "/package/bin/clean", forward: [] },
    { args: [ "find-conflicts", "--count" ],
      path: "/package/bin/find-conflicts", forward: [ "--count" ] },
  ];

  aCases.forEach(({ args, legacy = null, path, forward }) => {
    assert.deepStrictEqual(
      faDispatchPlan( args, sDirBin, aDispatchDependencies ),
      { sCommandPath: path, vsForward: forward },
      args.join( " " )
    );
  });
  assert.strictEqual( faDispatchPlan([ "missing" ], sDirBin, aDispatchDependencies ), null );
  assert.strictEqual( faDispatchPlan([ "modularize" ], sDirBin, aDispatchDependencies ), null );
  assert.strictEqual( faDispatchPlan([ "reamp" ], sDirBin, aDispatchDependencies ), null );
  assert.strictEqual( faDispatchPlan([ "spec-map", "--hash", "s-abc123" ], sDirBin, aDispatchDependencies ), null );
});
