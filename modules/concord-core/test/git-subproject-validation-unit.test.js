"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faValidateChildProjects } = require(
  "../scripts/module-validation.js"
);
const { faValidateModuleMap } = require( "../scripts/module-validation.js" );

// @proves s-6g7x4t
// @proves s-6g7x4v
// @proves s-6g7x5j
// @proves s-6g7x4w
// @proves s-6g7x5x
// @proves s-6g7x5y
/* {#ut-gitpr6} */ test( "validates a child with its exact local Concord and never a global command", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-child-check-" ));
  const sChild = path.join( sParent, "child" );
  const sLocal = path.join( sChild, "node_modules", "@debonet", "concord" );
  fs.mkdirSync( path.join( sLocal, "bin" ), { recursive: true });
  fs.writeFileSync( path.join( sLocal, "package.json" ), JSON.stringify({
    version: require( "../../../package.json" ).version
  }));
  fs.writeFileSync( path.join( sLocal, "bin", "concord" ), "" );
  const vaArg = [];
  const fSpawn = ( sCommand, vaCommand, aOptions ) => {
    vaArg.push({ sCommand, vaCommand, aOptions });
    return { status: 0, stdout: "Gate: pass\n", stderr: "" };
  };
  try{
    const vaResult = faValidateChildProjects({
      sDirRoot: sParent,
      vaChildProjectStatus: [{ project_id: "project-0123456789abcdef",
        path: "child", required: true, status: "ready" }]
    }, fSpawn);
    expect( vaResult ).toEqual([{ project_id: "project-0123456789abcdef",
      path: "child", status: "valid" }]);
    expect( vaArg ).toHaveLength( 1 );
    expect( vaArg[ 0 ].sCommand ).toBe( process.execPath );
    expect( vaArg[ 0 ].vaCommand ).toEqual([ path.join( sLocal, "bin", "concord" ), "validate" ]);
    expect( vaArg[ 0 ].aOptions.cwd ).toBe( sChild );
    expect( vaArg[ 0 ].aOptions ).not.toHaveProperty( "env" );
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-6g7x4t
// @proves s-6g7x4u
/* {#ut-gitpr7} */ test( "fails required children when local validation fails and tolerates an absent optional child", () => {
  const vaResult = faValidateChildProjects({ sDirRoot: process.cwd(),
    vaChildProjectStatus: [
      { project_id: "project-0123456789abcdef", path: "child", required: true, status: "unadopted" },
      { project_id: "project-1123456789abcdef", path: "optional", required: false, status: "missing" }
    ]
  });
  expect( vaResult.map(( a ) => a.status )).toEqual([ "unadopted", "optional-missing" ]);
});

// @proves s-6g7x5j
/* {#ut-gitpr9} */ test( "rejects a child-local Concord with an incompatible major version", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-child-version-" ));
  const sChild = path.join( sParent, "child" );
  const sLocal = path.join( sChild, "node_modules", "@debonet", "concord" );
  fs.mkdirSync( path.join( sLocal, "bin" ), { recursive: true });
  fs.writeFileSync( path.join( sLocal, "package.json" ), JSON.stringify({ version: "99.0.0" }));
  fs.writeFileSync( path.join( sLocal, "bin", "concord" ), "" );
  try{
    const vaResult = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [{ project_id: "project-0123456789abcdef",
        path: "child", required: true, status: "ready" }]
    }, () => { throw new Error( "must not invoke incompatible executable" ); });
    expect( vaResult[ 0 ].status ).toBe( "incompatible" );
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-6g7x4t
// @proves s-6g7x4v
// @proves s-6g7x5j
/* {#ut-gpr014} */ test( "reports unreadable package, spawn errors, and child gate failures", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-child-error-" ));
  const sChild = path.join( sParent, "child" );
  const sLocal = path.join( sChild, "node_modules", "@debonet", "concord" );
  const aReady = { project_id: "project-0123456789abcdef", path: "child",
    required: true, status: "ready" };
  try{
    fs.mkdirSync( sChild, { recursive: true });
    const aUnreadable = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] });
    expect( aUnreadable[ 0 ] ).toMatchObject({ status: "invalid" });
    expect( aUnreadable[ 0 ].problem ).toMatch( /cannot read child-local Concord package/u );

    fs.mkdirSync( path.join( sLocal, "bin" ), { recursive: true });
    fs.writeFileSync( path.join( sLocal, "package.json" ), JSON.stringify({
      version: require( "../../../package.json" ).version
    }));
    fs.writeFileSync( path.join( sLocal, "bin", "concord" ), "" );
    const aThrown = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, () => { throw new Error( "spawn denied" ); });
    expect( aThrown[ 0 ].problem ).toMatch( /cannot invoke child-local Concord: spawn denied/u );
    const aFailed = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, () => ({ status: 1, stdout: "failed\nmore", stderr: "" }));
    expect( aFailed[ 0 ] ).toMatchObject({ status: "invalid", problem: "failed | more" });
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-6g7x4q
// @proves s-6g7x4p
// @proves s-6g7x4u
// @proves s-6g7x5m
// @proves s-6g7x5n
/* {#ut-gitpr8} */ test( "rejects a parent module root that overlaps a child project root", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-child-overlap-" ));
  fs.mkdirSync( path.join( sRoot, "modules", "parent-module" ), { recursive: true });
  const aModel = {
    aFiles: { sDirRoot: sRoot,
      aConfig: { project_id: "project-fedcba9876543210", child_projects: [] },
      vaProjectBoundaryIssue: [], vaChildProjectStatus: [{
        project_id: "project-0123456789abcdef", path: "modules/parent-module/child",
        kind: "subtree", required: true, status: "unadopted"
      }] },
    vaGeneratedOutput: [], vaMarker: [], vaCallTest: [], aLines: {},
    vaCode: [], vaTestParsed: [], vaSpecParsed: []
  };
  try{
    const aResult = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ id: "module-0123456789abcdef", name: "Parent Module",
        purpose: "Owns parent files.", directory: "modules/parent-module",
        source_files: [], dependencies: [] }], retired_modules: []
    }, { sRoot });
    expect( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "module-child-boundary-overlap"
    ))).toBe( true );
    expect( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "child-project-validation"
    ))).toBe( true );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-6g7x5m
// @proves s-6g7x5n
/* {#ut-gpr011} */ test( "accepts a delegated module only when parent and child identity agree", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-child-module-" ));
  const sChild = path.join( sRoot, "modules", "delegated" );
  const sLocal = path.join( sChild, "node_modules", "@debonet", "concord" );
  fs.mkdirSync( path.join( sLocal, "bin" ), { recursive: true });
  fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sLocal, "package.json" ), JSON.stringify({
    version: require( "../../../package.json" ).version
  }));
  fs.writeFileSync( path.join( sLocal, "bin", "concord" ), "" );
  const sModuleId = "module-0123456789abcdef";
  const aChildMap = { schema_version: 2, modules: [{ id: sModuleId,
    name: "Delegated Work", directory: "src/delegated", source_files: [],
    dependencies: [] }], retired_modules: [] };
  fs.writeFileSync( path.join( sChild, ".concord", "module-map.json" ),
    JSON.stringify( aChildMap ));
  const aModel = {
    aFiles: { sDirRoot: sRoot,
      aConfig: { project_id: "project-fedcba9876543210", child_projects: [] },
      vaProjectBoundaryIssue: [], vaChildProjectStatus: [{
        project_id: "project-0123456789abcdef", module_id: sModuleId,
        path: "modules/delegated", kind: "git-subproject", required: true,
        status: "ready", aModuleMap: aChildMap
      }] },
    vaGeneratedOutput: [], vaMarker: [], vaCallTest: [], aLines: {},
    vaCode: [], vaTestParsed: [], vaSpecParsed: []
  };
  const aParentModule = { id: sModuleId, name: "Delegated Work",
    purpose: "Owned by the child project.", directory: "modules/delegated",
    source_files: [], dependencies: [] };
  try{
    const aValid = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [ aParentModule ], retired_modules: [] }, {
      sRoot, fSpawnChild: () => ({ status: 0, stdout: "Gate: pass", stderr: "" })
    });
    expect( aValid.vaIssue.filter(( aIssue ) => (
      [ "module-child-boundary-overlap", "child-module-mismatch" ].includes( aIssue.code )
    ))).toEqual([]);

    const aWrongName = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ ...aParentModule, name: "Other Name" }], retired_modules: [] }, {
      sRoot, fSpawnChild: () => ({ status: 0, stdout: "Gate: pass", stderr: "" })
    });
    expect( aWrongName.vaIssue.some(( aIssue ) => (
      aIssue.code === "child-module-mismatch"
    ))).toBe( true );
    const aWrongRoot = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ ...aParentModule, directory: "modules/another", source_files: [ "owned.js" ] }],
      retired_modules: [] }, {
      sRoot, fSpawnChild: () => ({ status: 0, stdout: "Gate: pass", stderr: "" })
    });
    expect( aWrongRoot.vaIssue.filter(( aIssue ) => (
      aIssue.code === "child-module-mismatch" || aIssue.code === "delegated-module-source-files"
    )).length ).toBeGreaterThanOrEqual( 1 );
    const aParentClaimsFiles = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ ...aParentModule, source_files: [ "owned.js" ] }], retired_modules: [] }, {
      sRoot, fSpawnChild: () => ({ status: 0, stdout: "Gate: pass", stderr: "" })
    });
    expect( aParentClaimsFiles.vaIssue.some(( aIssue ) => (
      aIssue.code === "delegated-module-source-files"
    ))).toBe( true );

    const aMissingParent = faValidateModuleMap({ ...aModel,
      aFiles: { ...aModel.aFiles, vaChildProjectStatus: [{
        ...aModel.aFiles.vaChildProjectStatus[ 0 ], module_id: "module-9999999999999999"
      }] }
    }, { schema_version: 2, modules: [], retired_modules: [] }, {
      sRoot, fSpawnChild: () => ({ status: 0, stdout: "Gate: pass", stderr: "" })
    });
    expect( aMissingParent.vaIssue.some(( aIssue ) => (
      aIssue.code === "child-module-mismatch"
    ))).toBe( true );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-6g7x4r
// @proves s-6g7x5i
/* {#ut-gpr015} */ test( "keeps child dependencies project-qualified and rejects an unowned source", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-child-edge-" ));
  const sChild = path.join( sRoot, "modules", "delegated" );
  const sLocal = path.join( sChild, "node_modules", "@debonet", "concord" );
  const sModuleId = "module-0123456789abcdef";
  const aChildMap = { schema_version: 2, modules: [{ id: sModuleId,
    name: "Delegated Work", directory: "src/delegated", source_files: [],
    dependencies: [] }], retired_modules: [] };
  fs.mkdirSync( path.join( sLocal, "bin" ), { recursive: true });
  fs.mkdirSync( path.join( sChild, "src", "delegated" ), { recursive: true });
  fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sLocal, "package.json" ), JSON.stringify({
    version: require( "../../../package.json" ).version
  }));
  fs.writeFileSync( path.join( sLocal, "bin", "concord" ), "" );
  fs.writeFileSync( path.join( sChild, "concord.json" ), JSON.stringify({
    read_directories: [ "." ], ignored_directories: [ ".git", "node_modules", "tmp" ]
  }));
  fs.writeFileSync( path.join( sChild, ".concord", "module-map.json" ), JSON.stringify( aChildMap ));
  fs.writeFileSync( path.join( sChild, "src", "delegated", "index.js" ), "export const value = 1;\n" );
  fs.mkdirSync( path.join( sRoot, "modules", "client" ), { recursive: true });
  const aModel = {
    aFiles: { sDirRoot: sRoot,
      aConfig: { project_id: "project-fedcba9876543210", child_projects: [{
        project_id: "project-0123456789abcdef", module_id: sModuleId,
        path: "modules/delegated", kind: "subtree", required: true
      }] },
      vaProjectBoundaryIssue: [{ code: "fixture-boundary", message: "fixture boundary finding" }],
      vaChildProjectStatus: [{
        project_id: "project-0123456789abcdef", module_id: sModuleId,
        path: "modules/delegated", kind: "subtree", required: true,
        status: "ready", aModuleMap: aChildMap
      }] },
    vaGeneratedOutput: [], vaMarker: [],
    vaCallTest: [], aRootRefs: { vaList: [] },
    aLines: { vaImplements: [
      { sPath: "modules/client/client.js", sReason: null, sId: "s-client" },
      { sPath: "loose.js", sReason: null, sId: "s-loose" }
    ] },
    vaCode: [
      { sPath: "modules/client/client.js",
        sText: [ 'import "../delegated/src/delegated/index.js";',
          'import "../delegated/src/delegated/index.js?second";' ].join( "\n" ) + "\n" },
      { sPath: "loose.js", sText: 'import "./modules/delegated/src/delegated/index.js";\n' }
    ], vaTestParsed: [], vaSpecParsed: []
  };
  const aParentMap = { schema_version: 2, retired_modules: [], modules: [
    { id: "module-1111111111111111", name: "Client", purpose: "Client module.",
      directory: "modules/client", source_files: [], dependencies: [] },
    { id: sModuleId, name: "Delegated Work", purpose: "Child-owned module.",
      directory: "modules/delegated", source_files: [], dependencies: [] }
  ] };
  try{
    const aResult = faValidateModuleMap( aModel, aParentMap, {
      sRoot, fSpawnChild: () => ({ status: 0, stdout: "Gate: pass", stderr: "" })
    });
    expect( aResult.vaProjectDependency ).toContainEqual(expect.objectContaining({
      from: "module-1111111111111111", to: sModuleId,
      to_project_id: "project-0123456789abcdef"
    }));
    expect( aResult.vaProjectDependency ).toHaveLength( 2 );
    expect( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "unassigned-project-dependency" && aIssue.path === "loose.js"
    ))).toBe( true );
    expect( aResult.vaIssue.some(( aIssue ) => aIssue.code === "fixture-boundary" )).toBe( true );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true }); }
});
