"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sGuide = fs.readFileSync(
  path.join( __dirname, "../../../docs/migration-20261216.md" ), "utf8"
);

// @proves s-3fa0v2
/* {#ut-m16s3q} */ test( "directory migration preserves ids and names and forbids hand-editing the map", () => {
  expect( sGuide ).toContain(
    "Propose one durable directory root for each module, preserving ids and names."
  );
  expect( sGuide ).toContain(
    "After the human accepts the module boundaries, record the decision through `concord propose-modules --mark` with its motive, then apply it with `concord propose-modules --apply`."
  );
  expect( sGuide ).toContain( "Do not edit `.concord/module-map.json` manually." );
});

// @proves s-pavaf1
/* {#ut-m16p4v} */ test( "directory migration replaces static modularization with semantic proposals", () => {
  expect( sGuide ).toContain(
    "This release removes the static inferred-module command and its recommendation queue."
  );
  expect( sGuide ).toContain(
    "Use `concord propose-modules` for model-assisted module proposals and `concord validate-modules` to check an accepted directory-root map."
  );
  expect( sGuide ).not.toContain( "concord modularize --" );
});

// @proves s-r4m9tx
/* {#ut-m16r4a} */ test( "directory migration removes retired state and retains current proposal state", () => {
  expect( sGuide ).toContain(
    "Remove obsolete local state: `.concord/module-names.json`, `.concord/modularization-report.json`, and `.concord/modularization-decisions/`."
  );
  expect( sGuide ).toContain(
    "Preserve `.concord/module-map.json`, `.concord/modularization-proposals/`, `.concord/module-proposal-decisions/`, and `.concord/modularization-worklists/`."
  );
});
