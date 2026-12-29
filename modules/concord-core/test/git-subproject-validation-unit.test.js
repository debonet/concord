"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faValidateChildProjects } = require(
  "../scripts/module-validation.js"
);
const { faValidateModuleMap } = require( "../scripts/module-validation.js" );
const sPackageVersion = require( "../../../package.json" ).version;
const faGlobalPackage = ( sRoot, sVersion = sPackageVersion ) => {
  const sGlobalRoot = path.join( sRoot, "global-node-modules" );
  const sPackage = path.join( sGlobalRoot, "@debonet", "concord" );
  fs.mkdirSync( path.join( sPackage, "bin" ), { recursive: true });
  fs.writeFileSync( path.join( sPackage, "package.json" ), JSON.stringify({
    version: sVersion, bin: { concord: "bin/concord" }
  }));
  fs.writeFileSync( path.join( sPackage, "bin", "concord" ), "#!/usr/bin/env node\n" );
  return { sGlobalRoot, sBin: path.join( sPackage, "bin", "concord" ) };
};
const fSpawnForGlobal = ( sGlobalRoot, sBin, vaCalls = [], aOptions = {}) => (
  ( sCommand, vaCommand, aSpawnOptions ) => {
    vaCalls.push({ sCommand, vaCommand, aSpawnOptions });
    if( sCommand === "npm" ){
      return aOptions.aRootResult || { status: 0,
        stdout: sGlobalRoot + "\n", stderr: "" };
    }
    if( sCommand === process.execPath && vaCommand[ 0 ] === sBin ){
      if( aOptions.eThrow ){ throw new Error( aOptions.eThrow ); }
      return aOptions.aValidateResult || { status: 0,
        stdout: "Gate: pass\n", stderr: "" };
    }
    throw new Error( `unexpected child-validation command: ${sCommand} ${vaCommand.join( " " )}` );
  }
);

// @proves s-4z8c1s
// @proves s-0h2vqg
// @proves s-slpbh2
// @proves s-6g7x4w
// @proves s-6g7x5x
// @proves s-6g7x5y
/* {#ut-gitpr6} */ test( "validates a child with the compatible global Concord and no child-local package", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-child-check-" ));
  const sChild = path.join( sParent, "child" );
  fs.mkdirSync( sChild, { recursive: true });
  const { sGlobalRoot, sBin } = faGlobalPackage( sParent );
  const vaArg = [];
  try{
    const vaResult = faValidateChildProjects({
      sDirRoot: sParent,
      vaChildProjectStatus: [{ project_id: "project-0123456789abcdef",
        path: "child", required: true, status: "ready" }]
    }, fSpawnForGlobal( sGlobalRoot, sBin, vaArg ));
    expect( vaResult ).toEqual([{ project_id: "project-0123456789abcdef",
      path: "child", status: "valid" }]);
    expect( vaArg ).toHaveLength( 2 );
    expect( vaArg[ 0 ] ).toMatchObject({ sCommand: "npm",
      vaCommand: [ "root", "--global" ], aSpawnOptions: { cwd: sChild }});
    expect( vaArg[ 1 ] ).toMatchObject({ sCommand: process.execPath,
      vaCommand: [ sBin, "validate" ], aSpawnOptions: { cwd: sChild }});
    expect( fs.existsSync( path.join( sChild, "node_modules" ))).toBe( false );
    expect( vaArg.some(( a ) => a.sCommand === "npm"
      && /install|view|publish/u.test( a.vaCommand.join( " " )))).toBe( false );
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-4z8c1s
// @proves s-4z8c1t
/* {#ut-gitp10} */ test( "allows recursion to a required child without a module map", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-child-implicit-module-" ));
  const sChild = path.join( sRoot, "child" );
  fs.mkdirSync( sChild, { recursive: true });
  const { sGlobalRoot, sBin } = faGlobalPackage( sRoot );
  try{
    const aModel = { aFiles: {
      sDirRoot: sRoot,
      aConfig: { project_id: "project-fedcba9876543210", child_projects: [] },
      vaProjectBoundaryIssue: [],
      vaChildProjectStatus: [{ project_id: "project-0123456789abcdef",
        path: "child", required: true, status: "ready", aModuleMap: null }]
    }, vaGeneratedOutput: [], vaMarker: [], vaCallTest: [], aLines: {},
    vaCode: [], vaTestParsed: [], vaSpecParsed: [] };
    const aResult = faValidateModuleMap( aModel, null, {
      sRoot, bImplicitWholeProject: true,
      fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aResult.bValid ).toBe( true );
    expect( aResult.bImplicitWholeProject ).toBe( true );
    expect( aResult.vaChildValidation ).toEqual([{
      project_id: "project-0123456789abcdef", path: "child", status: "valid"
    }]);
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-4z8c1s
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

// @proves s-2p3ff6
/* {#ut-gitpr9} */ test( "rejects an incompatible globally installed Concord before child validation", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-child-version-" ));
  const sChild = path.join( sParent, "child" );
  fs.mkdirSync( sChild, { recursive: true });
  const { sGlobalRoot, sBin } = faGlobalPackage( sParent, "99.0.0" );
  const vaCalls = [];
  try{
    const vaResult = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [{ project_id: "project-0123456789abcdef",
        path: "child", required: true, status: "ready" }]
    }, fSpawnForGlobal( sGlobalRoot, sBin, vaCalls ));
    expect( vaResult[ 0 ].status ).toBe( "incompatible" );
    expect( vaCalls ).toHaveLength( 1 );
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-4z8c1s
// @proves s-0h2vqg
// @proves s-2p3ff6
// @proves s-slpbh2
/* {#ut-gpr014} */ test( "reports unreadable package, spawn errors, and child gate failures", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-child-error-" ));
  const sChild = path.join( sParent, "child" );
  const aReady = { project_id: "project-0123456789abcdef", path: "child",
    required: true, status: "ready" };
  try{
    fs.mkdirSync( sChild, { recursive: true });
    const aUnreadable = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, ( sCommand ) => ({
        status: 0, stdout: sCommand === "npm" ? path.join( sParent, "missing-global" ) : "",
        stderr: ""
      }));
    expect( aUnreadable[ 0 ] ).toMatchObject({ status: "missing-global-concord" });
    expect( aUnreadable[ 0 ].problem ).toMatch( /global @debonet\/concord package/u );

    const { sGlobalRoot, sBin } = faGlobalPackage( sParent );
    const vaThrowCalls = [];
    const aThrown = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, fSpawnForGlobal( sGlobalRoot, sBin,
      vaThrowCalls, { eThrow: "spawn denied" }));
    expect( aThrown[ 0 ].problem ).toMatch( /cannot invoke global Concord: spawn denied/u );
    expect( vaThrowCalls ).toHaveLength( 2 );
    const vaFailedCalls = [];
    const aFailed = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, fSpawnForGlobal( sGlobalRoot, sBin,
      vaFailedCalls, { aValidateResult: { status: 1,
        stdout: "failed\nmore", stderr: "" }}));
    expect( aFailed[ 0 ] ).toMatchObject({ status: "invalid", problem: "failed | more" });
    expect( vaFailedCalls ).toHaveLength( 2 );
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-0h2vqg
// @proves s-2p3ff6
// @proves s-slpbh2
/* {#ut-o5ezdb} */ test( "refuses child validation when global Concord cannot be located or executed", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sParent = fs.mkdtempSync( path.join( sTmp, "concord-global-discovery-" ));
  const sChild = path.join( sParent, "child" );
  fs.mkdirSync( sChild, { recursive: true });
  const aReady = { project_id: "project-0123456789abcdef", path: "child",
    required: true, status: "ready" };
  try{
    const aRootThrows = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, () => {
      throw new Error( "npm root unavailable" );
    });
    expect( aRootThrows[ 0 ] ).toMatchObject({ status: "invalid" });
    expect( aRootThrows[ 0 ].problem ).toMatch( /cannot locate global Concord/u );

    const aRootFailed = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, () => ({ status: 1,
      stdout: "", stderr: "npm root failed" }));
    expect( aRootFailed[ 0 ] ).toMatchObject({ status: "missing-global-concord" });
    expect( aRootFailed[ 0 ].problem ).toMatch( /npm root failed/u );

    const aRootAmbiguous = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, () => ({ status: 0,
      stdout: "/one\n/two\n", stderr: "" }));
    expect( aRootAmbiguous[ 0 ] ).toMatchObject({ status: "invalid" });
    expect( aRootAmbiguous[ 0 ].problem ).toMatch( /one absolute directory/u );

    const { sGlobalRoot, sBin } = faGlobalPackage( sParent, "not-a-version" );
    const aMalformedVersion = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, fSpawnForGlobal( sGlobalRoot, sBin ));
    expect( aMalformedVersion[ 0 ] ).toMatchObject({ status: "invalid" });
    expect( aMalformedVersion[ 0 ].problem ).toMatch( /invalid semantic version/u );

    fs.writeFileSync( path.join( sGlobalRoot, "@debonet", "concord", "package.json" ),
      JSON.stringify({ version: sPackageVersion, bin: { concord: "bin/concord" }}));
    fs.rmSync( sBin );
    const aMissingExecutable = faValidateChildProjects({ sDirRoot: sParent,
      vaChildProjectStatus: [ aReady ] }, fSpawnForGlobal( sGlobalRoot, sBin ));
    expect( aMissingExecutable[ 0 ] ).toMatchObject({ status: "missing-global-concord" });
    expect( aMissingExecutable[ 0 ].problem ).toMatch( /declared concord executable/u );
  }
  finally{ fs.rmSync( sParent, { recursive: true, force: true }); }
});

// @proves s-6g7x4q
// @proves s-6g7x4p
// @proves s-6g7x4u
// @proves s-6g7x5m
// @proves s-4z8c1t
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
// @proves s-4z8c1t
/* {#ut-gpr011} */ test( "accepts a delegated module only when parent and child identity agree", () => {
  const sTmp = path.join( process.cwd(), "tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-child-module-" ));
  const sChild = path.join( sRoot, "modules", "delegated" );
  const { sGlobalRoot, sBin } = faGlobalPackage( sRoot );
  fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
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
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aValid.vaIssue.filter(( aIssue ) => (
      [ "module-child-boundary-overlap", "child-module-mismatch" ].includes( aIssue.code )
    ))).toEqual([]);

    const aWrongName = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ ...aParentModule, name: "Other Name" }], retired_modules: [] }, {
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aWrongName.vaIssue.some(( aIssue ) => (
      aIssue.code === "child-module-mismatch"
    ))).toBe( true );
    const aWrongRoot = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ ...aParentModule, directory: "modules/another", source_files: [ "owned.js" ] }],
      retired_modules: [] }, {
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aWrongRoot.vaIssue.filter(( aIssue ) => (
      aIssue.code === "child-module-mismatch" || aIssue.code === "delegated-module-source-files"
    )).length ).toBeGreaterThanOrEqual( 1 );
    const aParentClaimsFiles = faValidateModuleMap( aModel, { schema_version: 2,
      modules: [{ ...aParentModule, source_files: [ "owned.js" ] }], retired_modules: [] }, {
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aParentClaimsFiles.vaIssue.some(( aIssue ) => (
      aIssue.code === "delegated-module-source-files"
    ))).toBe( true );

    const aMissingParent = faValidateModuleMap({ ...aModel,
      aFiles: { ...aModel.aFiles, vaChildProjectStatus: [{
        ...aModel.aFiles.vaChildProjectStatus[ 0 ], module_id: "module-9999999999999999"
      }] }
    }, { schema_version: 2, modules: [], retired_modules: [] }, {
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aMissingParent.bImplicitWholeProject ).toBe( true );
    expect( aMissingParent.vaIssue.some(( aIssue ) => (
      aIssue.code === "child-module-mismatch"
    ))).toBe( false );

    const aMissingMappedParent = faValidateModuleMap({ ...aModel,
      aFiles: { ...aModel.aFiles, vaChildProjectStatus: [{
        ...aModel.aFiles.vaChildProjectStatus[ 0 ], module_id: "module-9999999999999999"
      }] }
    }, { schema_version: 2, modules: [ aParentModule ], retired_modules: [] }, {
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aMissingMappedParent.vaIssue.some(( aIssue ) => (
      aIssue.code === "child-module-mismatch"
    ))).toBe( true );

    const sChildSource = path.join( sChild, "src.js" );
    fs.writeFileSync( sChildSource, "module.exports = 1;\n" );
    const aGeneratedFromChild = faValidateModuleMap({ ...aModel,
      vaGeneratedOutput: [{ path: "generated/output.js", source_path:
        "modules/delegated/src.js", source_paths: [ "modules/delegated/src.js" ],
        tags_match: true }]
    }, { schema_version: 2, modules: [], retired_modules: [] }, {
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
    });
    expect( aGeneratedFromChild.vaIssue.some(( aIssue ) => (
      aIssue.code === "generated-source-reference"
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
  const { sGlobalRoot, sBin } = faGlobalPackage( sRoot );
  const sModuleId = "module-0123456789abcdef";
  const aChildMap = { schema_version: 2, modules: [{ id: sModuleId,
    name: "Delegated Work", directory: "src/delegated", source_files: [],
    dependencies: [] }], retired_modules: [] };
  fs.mkdirSync( path.join( sChild, "src", "delegated" ), { recursive: true });
  fs.mkdirSync( path.join( sChild, ".concord" ), { recursive: true });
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
      sRoot, fSpawnChild: fSpawnForGlobal( sGlobalRoot, sBin )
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
