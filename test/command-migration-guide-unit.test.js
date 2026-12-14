"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sGuide = fs.readFileSync(
  path.join( __dirname, "..", "docs", "migration-20261213.md" ), "utf8"
);

// @proves s-1z7c8n
/* {#ut-5pzxcp} */ test( "the migration guide puts command replacement before the release", () => {
  expect( sGuide ).toContain(
    "Replace project invocations with canonical command names before updating"
  );
});

// @proves s-ug1vm8
/* {#ut-aa3bfs} */ test( "the migration guide maps every command family", () => {
  [
    "| `concord spec-map [<spec path>]` | `concord diagnostics [<spec path>]` |",
    "| `concord spec-map --gate` | `concord validate` |",
    "| `concord spec-map --assign` | `concord remap` |",
    "| `concord spec-map --clear-cache` | `concord clean` |",
    "| `concord spec-map --split-parts` | `concord migrate --split-parts` |",
    "| `concord spec-map <query options>` | `concord query <same query options>` |"
  ].forEach(( sRow ) => expect( sGuide ).toContain( sRow ));
});

// @proves s-0s28zu
/* {#ut-eguwun} */ test( "the migration guide clears cache before a checksum-era operation", () => {
  expect( sGuide ).toContain(
    "| `concord spec-map --cache-checksum <operation>` | `concord clean`, then the canonical command for `<operation>` |"
  );
  expect( sGuide ).toContain(
    "it cleared the parse cache before dispatch"
  );
});

// @proves s-v8t3kd
/* {#ut-2e6w7p} */ test( "the migration guide replaces reamp invocations with remap", () => {
  expect( sGuide ).toContain( "| `reamp [<arguments>]` | `remap [<arguments>]` |" );
});

// @proves s-p6x2qm
/* {#ut-vb1s8n} */ test( "the migration guide removes the disposable legacy cache", () => {
  expect( sGuide ).toContain(
    "Remove the disposable old cache directory (`.git/spec-map/cache` when `.git` is a directory, otherwise `tmp/spec-map/cache`)."
  );
  expect( sGuide ).toContain(
    "The new parsed-source cache uses `.git/concord/cache` when `.git` is a directory and `tmp/concord/cache` otherwise; it does not read the old cache."
  );
});
