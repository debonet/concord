"use strict";

const assert = require( "assert" );
const { faDispatchPlan } = require( "../scripts/concord.js" );

// @proves s-p0iqya
// @proves s-6171kw
// @proves s-4ebxr3
// @proves s-c3vnno
// @proves s-dsbbn8
// @proves s-uisfob
// @proves s-y7klju
// @proves s-ws11ii
// @proves s-wcdjwh
// @proves s-jsdtad
// @proves s-6o60ol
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
      path: "/package/scripts/tag-retrieval.js",
      forward: [ "get", "#s-abc123", "#m-def456" ] },
    { args: [ "find", "#s-abc123" ],
      path: "/package/scripts/tag-retrieval.js", forward: [ "find", "#s-abc123" ] },
    { args: [ "query", "--guidance", "--for", "fixer" ],
      path: "/package/bin/query", forward: [ "--guidance", "--for", "fixer" ] },
    { args: [ "diagnostics", "specs/build.md" ],
      path: "/package/bin/diagnostics", forward: [ "specs/build.md" ] },
    { args: [ "validate" ], path: "/package/bin/validate", forward: [] },
    { args: [ "spec-coverage" ], path: "/package/bin/spec-coverage", forward: [] },
    { args: [ "remap", "--check" ], path: "/package/bin/remap",
      forward: [ "--check" ] },
    { args: [ "clean" ], path: "/package/bin/clean", forward: [] },
    { args: [ "find-conflicts", "--count" ],
      path: "/package/bin/find-conflicts", forward: [ "--count" ] },
    { args: [ "reamp", "--check" ], legacy: "remap",
      path: "/package/bin/remap", forward: [ "--check" ] }
  ];

  aCases.forEach(({ args, legacy = null, path, forward }) => {
    assert.deepStrictEqual(
      faDispatchPlan( args, sDirBin, legacy ),
      { sCommandPath: path, vsForward: forward },
      args.join( " " )
    );
  });
  assert.strictEqual( faDispatchPlan([ "missing" ], sDirBin, null ), null );
});
