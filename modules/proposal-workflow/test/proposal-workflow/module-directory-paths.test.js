"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { fsModuleSlug, faModuleDirectoryAssignments, fbSafeParent } = require(
  "../../scripts/module-directory-paths.js"
);

// @proves s-bwdbbp
// @proves s-hym1gi
/* {#ut-mdir01} */ test( "normalizes semantic names to bounded readable slugs", () => {
  expect( fsModuleSlug( "Agent File Sync" )).toBe( "agent-file-sync" );
  expect( fsModuleSlug( "Café & Tools" )).toBe( "cafe-tools" );
  expect( fsModuleSlug( "A".repeat( 100 ))).toBe( "a".repeat( 64 ));
});

// @proves s-bfe849
/* {#ut-pdfipe} */ test( "module parent safety rejects paths that escape or resolve to files", () => {
  const sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-module-parent-safe-" ));
  const sOutside = fs.mkdtempSync( path.join( os.tmpdir(), "concord-module-parent-outside-" ));
  try {
    fs.writeFileSync( path.join( sRoot, "not-directory" ), "file" );
    fs.symlinkSync( sOutside, path.join( sRoot, "outside-link" ), "dir" );
    expect( fbSafeParent( "modules/new", sRoot )).toBe( true );
    expect( fbSafeParent( "../outside", sRoot )).toBe( false );
    expect( fbSafeParent( "unsafe*parent", sRoot )).toBe( false );
    expect( fbSafeParent( "not-directory/child", sRoot )).toBe( false );
    expect( fbSafeParent( "outside-link/child", sRoot )).toBe( false );
    const fRealpath = fs.realpathSync;
    const aRootRealpath = jest.spyOn( fs, "realpathSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( path.resolve( String( sPath )) === sRoot ){
        throw new Error( "fixture root realpath failure" );
      }
      return fRealpath( sPath, ...vaArg );
    });
    try { expect( fbSafeParent( "modules", sRoot )).toBe( false ); }
    finally { aRootRealpath.mockRestore(); }

    const aChildRealpath = jest.spyOn( fs, "realpathSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( String( sPath ).endsWith( "/not-directory" )){
        throw new Error( "fixture child realpath failure" );
      }
      return fRealpath( sPath, ...vaArg );
    });
    try { expect( fbSafeParent( "not-directory", sRoot )).toBe( false ); }
    finally { aChildRealpath.mockRestore(); }

    const fStat = fs.statSync;
    const aStat = jest.spyOn( fs, "statSync" ).mockImplementation(( sPath, ...vaArg ) => {
      if( String( sPath ).endsWith( "/not-directory" )){
        throw new Error( "fixture stat failure" );
      }
      return fStat( sPath, ...vaArg );
    });
    try { expect( fbSafeParent( "not-directory", sRoot )).toBe( false ); }
    finally { aStat.mockRestore(); }
  }
  finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
    fs.rmSync( sOutside, { recursive: true, force: true });
  }
});

// @proves s-bwdbbp
/* {#ut-mdir02} */ test( "rejects empty, traversal-like, and control-character names", () => {
  expect( fsModuleSlug( "---" )).toBeNull();
  expect( fsModuleSlug( "../../secret" )).toBeNull();
  expect( fsModuleSlug( "Bad\nName" )).toBeNull();
});

// @proves s-parstb
// @proves s-wn6q87
// @proves s-1ft9j8
// @proves s-453d53
// @proves s-26b186
// @proves s-f1d959
/* {#ut-mdir03} */ test( "preserves saved roots and derives new roots under selected parents", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Renamed Display", directory: "ignored" },
    { id: "module-2222222222222222", name: "New Module",
      parent_directory: "plugins" }
  ], { modules: [{ id: "module-1111111111111111", name: "Old Display",
    directory: "packages/core-module" }] }, process.cwd(), {
    vaParentDirectory: [ "modules", "plugins" ], existsSync: () => false
  });
  expect( aResult.vaIssue ).toEqual( [] );
  expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "packages/core-module" );
  expect( aResult.maDirectory.get( "module-2222222222222222" )).toBe( "plugins/new-module" );
});

// @proves s-bsdpeh
// @proves s-ijoekj
// @proves s-l5qcmt
/* {#ut-mdir04} */ test( "resolves name collisions deterministically and reserves accepted roots", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-2222222222222222", name: "Agent Sync",
      parent_directory: "modules" },
    { id: "module-1111111111111111", name: "Agent Sync",
      parent_directory: "modules" }
  ], { modules: [{ id: "module-0000000000000000", name: "Agent Sync",
    directory: "modules/agent-sync" }] }, process.cwd(), { existsSync: () => false });
  expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "modules/agent-sync-2" );
  expect( aResult.maDirectory.get( "module-2222222222222222" )).toBe( "modules/agent-sync-3" );
});

// @proves s-453d53
// @proves s-bsdpeh
/* {#ut-mdir05} */ test( "chooses the lowest available suffix when a target already exists", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Agent Sync",
      parent_directory: "modules" }
  ], null, process.cwd(), { existsSync: ( sPath ) => sPath.endsWith( "agent-sync" ) });
  expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "modules/agent-sync-2" );
});

// @proves s-parstb
// @proves s-453d53
/* {#ut-mdir06} */ test( "preserves accepted roots with different parents", () => {
  const aResult = faModuleDirectoryAssignments([
    { id: "module-1111111111111111", name: "Alpha",
      parent_directory: "themes" }
  ], { modules: [
    { id: "module-0000000000000000", directory: "modules/a" },
    { id: "module-0000000000000001", directory: "packages/b" }
  ] }, process.cwd(), { vaParentDirectory: [ "modules", "themes" ] });
  expect( aResult.vaIssue ).toEqual( [] );
  expect( aResult.maDirectory.get( "module-1111111111111111" ))
    .toBe( "themes/alpha" );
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
  const vaModule = [{ id: "module-1111111111111111", name: "Agent Sync",
    parent_directory: "modules" }];
  expect( faModuleDirectoryAssignments( vaModule, null, process.cwd(),
    { vaParentDirectory: [ "modules" ], existsSync: () => false }).vaIssue )
    .toEqual( [] );
  expect( faModuleDirectoryAssignments([{ ...vaModule[ 0 ], directory: "modules/custom" }],
    null, process.cwd(), { vaParentDirectory: [ "modules" ],
      existsSync: () => false }).vaIssue.map(( aIssue ) => aIssue.code ))
    .toContain( "module-directory-proposed" );
});

// @proves s-453d53
// @proves s-bfe849
/* {#ut-mpar02} */ test( "rejects a missing or unconfigured module parent", () => {
  const aBase = { id: "module-1111111111111111", name: "Agent Sync" };
  [ {}, { parent_directory: "themes" },
    { parent_directory: "../outside" } ].forEach(( aSelection ) => {
    const aResult = faModuleDirectoryAssignments([ { ...aBase, ...aSelection } ],
      null, process.cwd(), { vaParentDirectory: [ "modules" ],
        existsSync: () => false });
    expect( aResult.maDirectory.size ).toBe( 0 );
    expect( aResult.vaIssue.map(( aIssue ) => aIssue.code ))
      .toContain( "module-parent" );
    expect( aResult.vaIssue[ 0 ].message ).toContain( aBase.id );
  });
});

// @proves s-26b186
// @proves s-453d53
// @proves s-316756
// @proves s-26b186
/* {#ut-mdir13} */ test( "derives private child roots beneath their accepted parent and preserves both roots", () => {
  const sParentId = "module-1111111111111111";
  const sChildId = "module-2222222222222222";
  const aResult = faModuleDirectoryAssignments([
    { id: sParentId, name: "Renamed Parent", parent_directory: "modules" },
    { id: sChildId, name: "Private Child", parent_module_id: sParentId }
  ], null, process.cwd(), {
    vaParentDirectory: [ "modules" ], existsSync: () => false
  });
  expect( aResult.vaIssue ).toEqual( [] );
  expect( aResult.maDirectory.get( sParentId )).toBe( "modules/renamed-parent" );
  expect( aResult.maDirectory.get( sChildId )).toBe(
    "modules/renamed-parent/modules/private-child"
  );

  const aPreserved = faModuleDirectoryAssignments([
    { id: sParentId, name: "Parent", parent_directory: "modules" },
    { id: sChildId, name: "Child", parent_module_id: sParentId }
  ], { modules: [
    { id: sParentId, name: "Older Parent", directory: "packages/stable-parent" },
    { id: sChildId, name: "Older Child", directory: "packages/stable-parent/modules/stable-child",
      parent_module_id: sParentId }
  ] });
  expect( aPreserved.vaIssue ).toEqual( [] );
  expect( aPreserved.maDirectory.get( sParentId )).toBe( "packages/stable-parent" );
  expect( aPreserved.maDirectory.get( sChildId )).toBe(
    "packages/stable-parent/modules/stable-child"
  );
  const aMovedParent = faModuleDirectoryAssignments([
    { id: sParentId, name: "Parent", parent_directory: "modules" },
    { id: sChildId, name: "Child", parent_module_id: "module-3333333333333333" }
  ], { modules: [
    { id: sParentId, name: "Parent", directory: "modules/parent" },
    { id: sChildId, name: "Child", directory: "modules/parent/modules/child",
      parent_module_id: sParentId }
  ] });
  expect( aMovedParent.vaIssue.map(( aIssue ) => aIssue.code )).toContain(
    "module-parent-changed"
  );
});

// @proves s-453d53
// @proves s-85ba05
/* {#ut-mdir14} */ test( "rejects missing and cyclic private-module parents", () => {
  const sParentId = "module-1111111111111111";
  const sChildId = "module-2222222222222222";
  const aMissing = faModuleDirectoryAssignments([
    { id: sChildId, name: "Child", parent_module_id: "module-9999999999999999" }
  ], null, process.cwd(), { existsSync: () => false });
  expect( aMissing.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "module-parent-missing" );

  const aCycle = faModuleDirectoryAssignments([
    { id: sParentId, name: "Parent", parent_module_id: sChildId },
    { id: sChildId, name: "Child", parent_module_id: sParentId }
  ], null, process.cwd(), { existsSync: () => false });
  expect( aCycle.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "module-parent-cycle" );

  const aBadShape = faModuleDirectoryAssignments([
    { id: sParentId, name: "Parent", parent_directory: "modules" },
    { id: sChildId, name: "Child", parent_directory: "modules",
      parent_module_id: sParentId }
  ], null, process.cwd(), { vaParentDirectory: [ "modules" ], existsSync: () => false });
  expect( aBadShape.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "module-parent-shape" );

  const sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-module-parent-root-" ));
  const sOutside = fs.mkdtempSync( path.join( os.tmpdir(), "concord-module-parent-outside-" ));
  try {
    fs.symlinkSync( sOutside, path.join( sRoot, "outside-link" ), "dir" );
    const aUnsafe = faModuleDirectoryAssignments([
      { id: sParentId, name: "Parent", parent_directory: "outside-link" }
    ], null, sRoot, { vaParentDirectory: [ "outside-link" ] });
    expect( aUnsafe.vaIssue.map(( aIssue ) => aIssue.code )).toContain(
      "module-parent-unsafe"
    );
  }
  finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
    fs.rmSync( sOutside, { recursive: true, force: true });
  }
});

// @proves s-l5qcmt
// @proves s-bsdpeh
/* {#ut-mdir08} */ test( "detects an occupied new module root without modifying it", () => {
  const sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-module-root-" ));
  try {
    fs.mkdirSync( path.join( sRoot, "modules", "taken" ), { recursive: true });
    const aResult = faModuleDirectoryAssignments([
      { id: "module-1111111111111111", name: "Taken",
        parent_directory: "modules" }
    ], null, sRoot, { vaParentDirectory: [ "modules" ] });
    expect( aResult.maDirectory.get( "module-1111111111111111" )).toBe( "modules/taken-2" );
    expect( fs.existsSync( path.join( sRoot, "modules", "taken-2" ))).toBe( false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-4j81xk
/* {#ut-mdir12} */ test( "uses an occupied derived root only when indexed split evidence authorizes it", () => {
  const aModule = { id: "module-1111111111111111", name: "Agent Sync",
    parent_directory: "modules" };
  const aAuthorized = faModuleDirectoryAssignments([ aModule ], null, process.cwd(), {
    vaParentDirectory: [ "modules" ],
    existsSync: ( sPath ) => sPath.endsWith( path.join( "modules", "agent-sync" )),
    fAllowExistingRoot: ( aCandidate, sDirectory ) => (
      aCandidate.id === aModule.id && sDirectory === "modules/agent-sync"
    )
  });
  expect( aAuthorized.vaIssue ).toEqual( [] );
  expect( aAuthorized.maDirectory.get( aModule.id )).toBe( "modules/agent-sync" );

  const aUnapproved = faModuleDirectoryAssignments([ aModule ], null, process.cwd(), {
    vaParentDirectory: [ "modules" ],
    existsSync: ( sPath ) => sPath.endsWith( path.join( "modules", "agent-sync" ))
  });
  expect( aUnapproved.maDirectory.get( aModule.id )).toBe( "modules/agent-sync-2" );
});
