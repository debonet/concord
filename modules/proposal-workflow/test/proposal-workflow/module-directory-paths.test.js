"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { fsModuleSlug, faModuleDirectoryAssignments } = require(
  "../../scripts/module-directory-paths.js"
);

// @proves s-bwdbbp
// @proves s-hym1gi
/* {#ut-mdir01} */ test( "normalizes semantic names to bounded readable slugs", () => {
  expect( fsModuleSlug( "Agent File Sync" )).toBe( "agent-file-sync" );
  expect( fsModuleSlug( "Café & Tools" )).toBe( "cafe-tools" );
  expect( fsModuleSlug( "A".repeat( 100 ))).toBe( "a".repeat( 64 ));
});

// @proves s-bwdbbp
/* {#ut-mdir02} */ test( "rejects empty, traversal-like, and control-character names", () => {
  expect( fsModuleSlug( "---" )).toBeNull();
  expect( fsModuleSlug( "../../secret" )).toBeNull();
  expect( fsModuleSlug( "Bad\nName" )).toBeNull();
});

// @proves s-q1a6vc
// @proves s-wn6q87
// @proves s-1ft9j8
/* {#ut-mdir03} */ test( "preserves saved roots and derives new roots under the existing parent", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Renamed Display", directory: "ignored" },
    { id: "module-2222222222222222", name: "New Module" }
  ], { modules: [{ id: "module-1111111111111111", name: "Old Display",
    directory: "packages/core-module" }] }, process.cwd(), { existsSync: () => false });
  expect( aResult.vaIssue ).toEqual( [] );
  expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "packages/core-module" );
  expect( aResult.maDirectory.get( "module-2222222222222222" )).toBe( "packages/new-module" );
});

// @proves s-bsdpeh
// @proves s-ijoekj
// @proves s-l5qcmt
/* {#ut-mdir04} */ test( "resolves name collisions deterministically and reserves accepted roots", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-2222222222222222", name: "Agent Sync" },
    { id: "module-1111111111111111", name: "Agent Sync" }
  ], { modules: [{ id: "module-0000000000000000", name: "Agent Sync",
    directory: "modules/agent-sync" }] }, process.cwd(), { existsSync: () => false });
  expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "modules/agent-sync-2" );
  expect( aResult.maDirectory.get( "module-2222222222222222" )).toBe( "modules/agent-sync-3" );
});

// @proves s-q1a6vc
// @proves s-bsdpeh
/* {#ut-mdir05} */ test( "chooses the lowest available suffix when a target already exists", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Agent Sync" }
  ], null, process.cwd(), { existsSync: ( sPath ) => sPath.endsWith( "agent-sync" ) });
  expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "modules/agent-sync-2" );
});

// @proves s-ijoekj
// @proves s-q1a6vc
/* {#ut-mdir06} */ test( "rejects accepted roots with incompatible module parents", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Alpha" }
  ], { modules: [
    { id: "module-0000000000000000", directory: "modules/a" },
    { id: "module-0000000000000001", directory: "packages/b" }
  ] }, process.cwd());
  expect( aResult.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "module-parent" );
});

// @proves s-ijoekj
/* {#ut-mdir10} */ test( "rejects an unsafe path in the accepted module map", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-2222222222222222", name: "Fresh Module" }
  ], { modules: [{ id: "module-1111111111111111", name: "Unsafe",
    directory: "../outside" }] }, process.cwd());
  expect( aResult.maDirectory.size ).toBe( 0 );
  expect( aResult.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "module-root-unsafe" );
});

// @proves s-c8w4m2
/* {#ut-mdir11} */ test( "requires directory migration before another proposal uses a legacy hash root", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Renamed Module" }
  ], { modules: [{ id: "module-1111111111111111", name: "Old Name",
    directory: "modules/module-1111111111111111" }] }, process.cwd());
  expect( aResult.maDirectory.size ).toBe( 0 );
  expect( aResult.vaIssue[ 0 ].code ).toBe( "module-root-legacy" );
  expect( aResult.vaIssue[ 0 ].message ).toContain( "concord migrate module-directories" );
});

// @proves s-l5qcmt
// @proves s-ijoekj
/* {#ut-mdir07} */ test( "proposal roots may be absent or exact, but a model-invented root is rejected", () => {
  const vaModule = [{ id: "module-1111111111111111", name: "Agent Sync" }];
  expect( faModuleDirectoryAssignments( vaModule, null, process.cwd(),
    { existsSync: () => false }).vaIssue ).toEqual( [] );
  expect( faModuleDirectoryAssignments([{ ...vaModule[ 0 ], directory: "modules/custom" }],
    null, process.cwd(), { existsSync: () => false }).vaIssue.map(( aIssue ) => aIssue.code ))
    .toContain( "module-directory-proposed" );
});

// @proves s-l5qcmt
// @proves s-bsdpeh
/* {#ut-mdir08} */ test( "detects an occupied new module root without modifying it", () => {
  const sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-module-root-" ));
  try {
    fs.mkdirSync( path.join( sRoot, "modules", "taken" ), { recursive: true });
    const aResult = faModuleDirectoryAssignments([
      { id: "module-1111111111111111", name: "Taken" }
    ], null, sRoot);
    expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "modules/taken-2" );
    expect( fs.existsSync( path.join( sRoot, "modules", "taken-2" ))).toBe( false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-4j81xk
/* {#ut-mdir12} */ test( "uses an occupied derived root only when indexed split evidence authorizes it", () => {
  const aModule = { id: "module-1111111111111111", name: "Agent Sync" };
  const aAuthorized = faModuleDirectoryAssignments([ aModule ], null, process.cwd(), {
    existsSync: ( sPath ) => sPath.endsWith( path.join( "modules", "agent-sync" )),
    fAllowExistingRoot: ( aCandidate, sDirectory ) => (
      aCandidate.id === aModule.id && sDirectory === "modules/agent-sync"
    )
  });
  expect( aAuthorized.vaIssue ).toEqual( [] );
  expect( aAuthorized.maDirectory.get( aModule.id )).toBe( "modules/agent-sync" );

  const aUnapproved = faModuleDirectoryAssignments([ aModule ], null, process.cwd(), {
    existsSync: ( sPath ) => sPath.endsWith( path.join( "modules", "agent-sync" ))
  });
  expect( aUnapproved.maDirectory.get( aModule.id )).toBe( "modules/agent-sync-2" );
});
