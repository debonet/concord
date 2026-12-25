"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faProjectBoundaryInventory } = require(
  "../scripts/project-boundary-discovery.js"
);
const { fvaWalkProjectPaths } = require(
  "../scripts/project-path-walking.js"
);

const faRoot = () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-boundary-" ));
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "src", "parent.js" ), "module.exports = 1;\n" );
  return sRoot;
};
const fzRemove = ( sRoot ) => fs.rmSync( sRoot, { recursive: true, force: true });

// @proves s-6g7x4i
// @proves s-6g7x4j
// @proves s-6g7x4k
// @proves s-6g7x55
/* {#ut-prjbd1} */ test( "detects both nested .git forms and excludes child files", () => {
  const sRoot = faRoot();
  try{
    fs.mkdirSync( path.join( sRoot, "nested-directory", ".git" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "nested-file" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "nested-file", ".git" ),
      "gitdir: ../.git/modules/nested-file\n" );
    fs.writeFileSync( path.join( sRoot, "nested-directory", "child.js" ), "x();\n" );
    fs.writeFileSync( path.join( sRoot, "nested-file", "child.js" ), "x();\n" );

    const aBoundary = faProjectBoundaryInventory( sRoot, {
      vsDirIgnored: [ ".git", "node_modules" ], vsDirRead: [ "." ]
    }, [ "." ]);
    expect( aBoundary.vsExcludedRoot ).toEqual([ "nested-directory", "nested-file" ]);
    expect( aBoundary.vaIssue.map(( a ) => a.code )).toEqual([
      "undeclared-child-project", "undeclared-child-project"
    ]);
    expect( fvaWalkProjectPaths(
      sRoot, [ "." ], [ ".git", "node_modules" ], aBoundary.vsExcludedRoot
    )).toEqual([ "src/parent.js" ]);
  }
  finally{ fzRemove( sRoot ); }
});

// @proves s-6g7x5k
// @proves s-6g7x4h
// @proves s-6g7x5d
/* {#ut-prjbd8} */ test( "reports an uninitialized configured Git subproject checkout", () => {
  const sRoot = faRoot();
  try{
    const sChild = path.join( sRoot, "child" );
    fs.mkdirSync( sChild, { recursive: true });
    fs.writeFileSync( path.join( sChild, ".git" ), "gitdir: ../.git/modules/child\n" );
    const aBoundary = faProjectBoundaryInventory( sRoot, {
      project_id: "project-fedcba9876543210",
      child_projects: [{ project_id: "project-0123456789abcdef",
        path: "child", kind: "git-subproject", required: true }],
      vsDirIgnored: [ ".git" ], vsDirRead: [ "." ]
    }, [ "." ]);
    expect( aBoundary.vaIssue.map(( aIssue ) => aIssue.code )).toContain(
      "uninitialized-child-checkout"
    );
    expect( aBoundary.vaChildStatus[ 0 ].status ).toBe( "unadopted" );
  }
  finally{ fzRemove( sRoot ); }
});

// @proves s-6g7x4f
// @proves s-6g7x54
/* {#ut-prjbd6} */ test( "accepts an explicit subtree boundary without a Git marker", () => {
  const sRoot = faRoot();
  try{
    const sChild = path.join( sRoot, "vendor", "child" );
    fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
    fs.mkdirSync( path.join( sChild, "node_modules", "@debonet", "concord", "bin" ), { recursive: true });
    fs.writeFileSync( path.join( sChild, "concord.json" ), JSON.stringify({
      project_id: "project-0123456789abcdef"
    }));
    fs.writeFileSync( path.join( sChild, "AGENTS.md" ), "This project uses Concord.\n" );
    fs.writeFileSync( path.join( sChild, ".concord", "module-map.json" ), JSON.stringify({
      schema_version: 2, modules: [], retired_modules: []
    }));
    fs.writeFileSync( path.join( sChild, "node_modules", "@debonet", "concord", "package.json" ), "{}" );
    fs.writeFileSync( path.join( sChild, "node_modules", "@debonet", "concord", "bin", "concord" ), "" );
    const aBoundary = faProjectBoundaryInventory( sRoot, {
      project_id: "project-fedcba9876543210",
      child_projects: [{ project_id: "project-0123456789abcdef",
        path: "vendor/child", kind: "subtree", required: true }],
      vsDirIgnored: [ ".git", "node_modules" ], vsDirRead: [ "." ]
    }, [ "." ]);
    expect( aBoundary.vaIssue ).toEqual([]);
    expect( aBoundary.vaChildStatus[ 0 ]).toMatchObject({ status: "ready" });
  }
  finally{ fzRemove( sRoot ); }
});

// @proves s-6g7x4d
// @proves s-6g7x4g
/* {#ut-prjbd7} */ test( "rejects duplicate project identity and overlapping child roots", () => {
  const sRoot = faRoot();
  try{
    fs.mkdirSync( path.join( sRoot, "outer", "inner" ), { recursive: true });
    const sId = "project-0123456789abcdef";
    const aBoundary = faProjectBoundaryInventory( sRoot, {
      project_id: sId,
      child_projects: [
        { project_id: sId, path: "outer", kind: "subtree", required: false },
        { project_id: "project-1123456789abcdef", path: "outer/inner", kind: "subtree", required: false },
        { project_id: "project-1123456789abcdef", path: "sibling", kind: "subtree", required: false }
      ], vsDirIgnored: [ ".git" ], vsDirRead: [ "." ]
    }, [ "." ]);
    expect( aBoundary.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "duplicate-project-id" );
    expect( aBoundary.vaIssue.map(( aIssue ) => aIssue.code )).toContain( "overlapping-child-projects" );
  }
  finally{ fzRemove( sRoot ); }
});

// @proves s-6g7x4f
// @proves s-6g7x4n
// @proves s-6g7x52
// @proves s-6g7x4h
// @proves s-6g7x54
/* {#ut-prjbd3} */ test( "accepts an explicitly configured adopted subproject", () => {
  const sRoot = faRoot();
  try{
    const sChild = path.join( sRoot, "child" );
    fs.mkdirSync( path.join( sRoot, ".git", "worktrees", "child" ), { recursive: true });
    fs.mkdirSync( sChild, { recursive: true });
    fs.writeFileSync( path.join( sChild, ".git" ), "gitdir: ../.git/worktrees/child\n" );
    fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
    fs.mkdirSync( path.join( sChild, "node_modules", "@debonet", "concord", "bin" ), { recursive: true });
    fs.writeFileSync( path.join( sChild, "concord.json" ), JSON.stringify({
      project_id: "project-0123456789abcdef"
    }));
    fs.writeFileSync( path.join( sChild, "AGENTS.md" ), "This project uses Concord.\n" );
    fs.writeFileSync( path.join( sChild, ".concord", "module-map.json" ), JSON.stringify({
      schema_version: 2, modules: [], retired_modules: []
    }));
    fs.writeFileSync( path.join( sChild, "node_modules", "@debonet", "concord", "package.json" ), "{}" );
    fs.writeFileSync( path.join( sChild, "node_modules", "@debonet", "concord", "bin", "concord" ), "" );
    const aBoundary = faProjectBoundaryInventory( sRoot, {
      project_id: "project-fedcba9876543210",
      child_projects: [{ project_id: "project-0123456789abcdef",
        path: "child", kind: "git-subproject", required: true }],
      vsDirIgnored: [ ".git", "node_modules" ], vsDirRead: [ "." ]
    }, [ "." ]);
    expect( aBoundary.vaIssue ).toEqual([]);
    expect( aBoundary.vaChildStatus[ 0 ]).toMatchObject({ status: "ready" });
    expect( aBoundary.vsExcludedRoot ).toEqual([ "child" ]);
  }
  finally{ fzRemove( sRoot ); }
});

// @proves s-6g7x4g
// @proves s-6g7x4h
// @proves s-6g7x5k
/* {#ut-prjbdc} */ test( "reports unsafe, missing, non-adopted, and invalid child boundaries", () => {
  const faRead = ( sName, aOptions = {}) => {
    const sRoot = faRoot();
    const sChild = path.join( sRoot, sName );
    if( !aOptions.missing && !aOptions.file ){
      if( aOptions.symlink ){
        const sTarget = path.join( sRoot, "real-child" );
        fs.mkdirSync( sTarget, { recursive: true });
        fs.symlinkSync( sTarget, sChild, "dir" );
      } else { fs.mkdirSync( sChild, { recursive: true }); }
      if( aOptions.git ){
        fs.mkdirSync( path.join( sChild, ".git" ), { recursive: true });
      }
      if( !aOptions.noConfig ){
        fs.writeFileSync( path.join( sChild, "concord.json" ), JSON.stringify({
          project_id: aOptions.wrongId
            ? "project-1123456789abcdef" : "project-0123456789abcdef"
        }));
      }
      if( !aOptions.noAgents ){
        fs.writeFileSync( path.join( sChild, "AGENTS.md" ), aOptions.notAdopted
          ? "This project does not use Concord.\n" : "This project uses Concord.\n" );
      }
      if( !aOptions.noPackage ){
        const sPackage = path.join( sChild, "node_modules", "@debonet", "concord" );
        fs.mkdirSync( path.join( sPackage, "bin" ), { recursive: true });
        fs.writeFileSync( path.join( sPackage, "package.json" ), "{}" );
        fs.writeFileSync( path.join( sPackage, "bin", "concord" ), "" );
      }
      if( !aOptions.noMap ){
        fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
        fs.writeFileSync( path.join( sChild, ".concord", "module-map.json" ),
          aOptions.invalidMap ? "{}" : JSON.stringify({
          schema_version: 2, modules: aOptions.wrongModule
            ? [{ id: "module-9999999999999999" }] : [],
            retired_modules: []
          }));
      }
    } else if( aOptions.file ){
      fs.writeFileSync( sChild, "not a directory\n" );
    }
    const aBoundary = faProjectBoundaryInventory( sRoot, {
      project_id: "project-fedcba9876543210",
      child_projects: [{ project_id: "project-0123456789abcdef",
        module_id: aOptions.moduleId ? "module-1111111111111111" : undefined,
        path: aOptions.unsafe ? "../outside" : sName,
        kind: aOptions.gitRequired ? "git-subproject" : "subtree",
        required: true }],
      vsDirIgnored: [ ".git", "node_modules" ], vsDirRead: [ "." ]
    }, [ "." ]);
    fzRemove( sRoot );
    return aBoundary;
  };

  expect( faRead( "child", { unsafe: true }).vaIssue.map(( a ) => a.code ) )
    .toContain( "unsafe-child-root" );
  expect( faRead( "symlink", { symlink: true }).vaIssue.map(( a ) => a.code ) )
    .toContain( "unsafe-child-root" );
  expect( faRead( "missing", { missing: true }).vaIssue.map(( a ) => a.code ) )
    .toContain( "missing-child-project" );
  expect( faRead( "not-directory", { file: true }).vaIssue.map(( a ) => a.code ) )
    .toContain( "missing-child-project" );
  expect( faRead( "no-git", { gitRequired: true }).vaIssue.map(( a ) => a.code ) )
    .toContain( "missing-child-git-marker" );
  const aBroken = faRead( "broken", { git: true, wrongId: true,
    noAgents: true, noPackage: true, invalidMap: true });
  expect( aBroken.vaIssue.map(( a ) => a.code )).toEqual(expect.arrayContaining([
    "child-project-id-mismatch", "unadopted-child-project",
    "missing-child-concord", "invalid-child-module-map"
  ]));
  expect( faRead( "no-map", { git: true, noMap: true }).vaIssue.map(( a ) => a.code ) )
    .toContain( "missing-child-module-map" );
  expect( faRead( "wrong-module", { git: true, moduleId: true, wrongModule: true })
    .vaIssue.map(( a ) => a.code ) )
    .toContain( "child-module-mismatch" );
});
