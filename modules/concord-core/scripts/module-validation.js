"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faImplementationRegions } = require( "./modularization-regions.js" );
const { faDependenciesByFile } = require( "./modularization-dependencies.js" );

const sModuleMapPath = ".concord/module-map.json";
const sConcordPackageVersion = JSON.parse( fs.readFileSync(
  path.join( __dirname, "../../../package.json" ), "utf8"
)).version;
const fsPosix = ( sPath ) => typeof sPath === "string"
  ? path.posix.normalize( sPath.replace( /\\/g, "/" )) : "";
const fbInside = ( sPath, sRoot ) => sPath === sRoot
  || sPath.startsWith( sRoot.replace( /\/$/, "" ) + "/" );
const fsDependencyReviewKey = ( aEvidence ) => JSON.stringify([
  fsPosix( aEvidence.path ), Number.isInteger( aEvidence.line )
    ? aEvidence.line : Number.isInteger( aEvidence.nLine ) ? aEvidence.nLine : null,
  aEvidence.kind || aEvidence.sKind || null,
  aEvidence.specifier || aEvidence.sSpecifier || null,
  aEvidence.reason || aEvidence.sReason || null
]);
const fsUnitTag = ( aCall ) => {
  if( aCall.sTestKind !== "unit" || !aCall.sUnitId ){ return null; }
  return aCall.sUnitId.startsWith( "#" )
    ? aCall.sUnitId : "#" + aCall.sUnitId;
};
const faCycleForComponent = ( vaId, maEdges ) => {
  const vsInComponent = new Set( vaId );
  const vaStack = [], vsActive = new Set(), vsDone = new Set();
  let vaCycle = null;
  const fVisit = ( sId ) => {
    vaStack.push( sId ); vsActive.add( sId );
    for( const sNext of Array.from( maEdges.get( sId ) || [])
      .filter(( sEntry ) => vsInComponent.has( sEntry )).sort()
    ){
      if( vsActive.has( sNext )){
        vaCycle = vaStack.slice( vaStack.indexOf( sNext )).concat( sNext );
        return true;
      }
      if( !vsDone.has( sNext ) && fVisit( sNext )){ return true; }
    }
  };
  for( const sId of vaId.slice().sort()){
    if( !vsDone.has( sId ) && fVisit( sId )){ break; }
  }
  return vaCycle;
};

// @implements s-4z8c1s
// @implements s-0h2vqg
// @implements s-2p3ff6
// @implements s-slpbh2
// @implements s-6g7x4w
// @implements s-6g7x5x
// @implements s-6g7x5y
// #im-70dabe61
// @tested-by #ut-gitpr6
// @tested-by #ut-gitpr9
// @tested-by #ut-gpr014
// @tested-by #ut-o5ezdb
const faValidateChildProjects = ( aFiles, fSpawn = spawnSync ) => {
  const vaResult = [];
  for( const aChild of aFiles?.vaChildProjectStatus || [] ){
    if( !aChild.required && aChild.status === "missing" ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "optional-missing" });
      continue;
    }
    if( aChild.status !== "ready" ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: aChild.status });
      continue;
    }
    const sRoot = path.resolve( aFiles.sDirRoot, aChild.path );
    let aRootRun;
    try{
      aRootRun = fSpawn( "npm", [ "root", "--global" ], {
        cwd: sRoot, encoding: "utf8", timeout: 10000, windowsHide: true
      });
    } catch( e ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "invalid", problem: `cannot locate global Concord: ${e.message}` });
      continue;
    }
    if( aRootRun.error || aRootRun.status !== 0 ){
      const sWhy = String( aRootRun.stderr || aRootRun.stdout
        || aRootRun.error?.message || "npm root --global failed" ).trim();
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "missing-global-concord",
        problem: `cannot locate the global npm package root: ${sWhy}` });
      continue;
    }
    const vaRootLine = String( aRootRun.stdout || "" ).trim().split( /\r?\n/u )
      .filter(( sLine ) => sLine.length );
    const sGlobalRoot = vaRootLine.length === 1 ? vaRootLine[ 0 ] : "";
    if( !path.isAbsolute( sGlobalRoot )){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "invalid", problem: "npm root --global did not return one absolute directory" });
      continue;
    }
    const sPackageRoot = path.resolve( sGlobalRoot, "@debonet", "concord" );
    const sPackagePath = path.join( sPackageRoot, "package.json" );
    let aPackage;
    try{ aPackage = JSON.parse( fs.readFileSync( sPackagePath, "utf8" )); }
    catch( e ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "missing-global-concord",
        problem: `cannot read global @debonet/concord package: ${e.message}` });
      continue;
    }
    const aVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/u
      .exec( String( aPackage.version || "" ));
    if( !aVersion ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "invalid", problem: `global @debonet/concord has invalid semantic version ${aPackage.version || "unknown"}` });
      continue;
    }
    if( aVersion[ 1 ] !== sConcordPackageVersion.split( "." )[ 0 ] ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "incompatible", problem: `global Concord ${aPackage.version} is incompatible with parent Concord ${sConcordPackageVersion}` });
      continue;
    }
    const sBinRelative = typeof aPackage.bin === "string"
      ? aPackage.bin : aPackage.bin?.concord;
    const sBin = typeof sBinRelative === "string"
      ? path.resolve( sPackageRoot, sBinRelative ) : "";
    let bValidBin = false;
    try{ bValidBin = Boolean( sBin && fbInside( sBin, sPackageRoot )
      && fs.statSync( sBin ).isFile()); }
    catch{}
    if( !bValidBin ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "missing-global-concord",
        problem: "global @debonet/concord package does not contain its declared concord executable" });
      continue;
    }
    let aRun;
    try{
      aRun = fSpawn( process.execPath, [ sBin, "validate" ], {
        cwd: sRoot, encoding: "utf8", timeout: 120000, windowsHide: true
      });
    } catch( e ){
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "invalid", problem: `cannot invoke global Concord: ${e.message}` });
      continue;
    }
    if( aRun.error || aRun.status !== 0 ){
      const sOutput = String( aRun.stderr || aRun.stdout || aRun.error?.message || "child validation failed" )
        .trim().split( /\r?\n/u ).slice( 0, 6 ).join( " | " );
      vaResult.push({ project_id: aChild.project_id, path: aChild.path,
        status: "invalid", problem: sOutput || "child validation failed" });
      continue;
    }
    vaResult.push({ project_id: aChild.project_id, path: aChild.path,
      status: "valid" });
  }
  return vaResult;
};
const fvaStronglyConnected = ( vsModule, maEdges ) => {
  let nIndex = 0;
  const maIndex = new Map(), maLow = new Map(), vaStack = [], vsStack = new Set();
  const vaComponent = [];
  const fVisit = ( sId ) => {
    maIndex.set( sId, nIndex ); maLow.set( sId, nIndex ); nIndex += 1;
    vaStack.push( sId ); vsStack.add( sId );
    for( const sNext of Array.from( maEdges.get( sId ) || []).sort()){
      if( !maIndex.has( sNext )){
        fVisit( sNext );
        maLow.set( sId, Math.min( maLow.get( sId ), maLow.get( sNext )));
      } else if( vsStack.has( sNext )){
        maLow.set( sId, Math.min( maLow.get( sId ), maIndex.get( sNext )));
      }
    }
    if( maLow.get( sId ) === maIndex.get( sId )){
      const vaPart = [];
      let sNext;
      do {
        sNext = vaStack.pop(); vsStack.delete( sNext ); vaPart.push( sNext );
      } while( sNext !== sId );
      vaComponent.push( vaPart.sort());
    }
  };
  vsModule.slice().sort().forEach(( sId ) => {
    if( !maIndex.has( sId )){ fVisit( sId ); }
  });
  return vaComponent;
};

// @implements s-b4559b
// @implements s-k7m2v9
// @implements s-w8q3m1
// @implements s-a8q3n6
// @tested-by #ut-mvld06
// #im-da9f8309
const faReadActiveModuleMap = ( sRoot ) => {
  const sPath = path.join( sRoot, sModuleMapPath );
  if( !fs.existsSync( sPath )){
    return { aMap: null, sProblem: null, bMissing: true, sPath };
  }
  try {
    const aMap = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    if( aMap?.schema_version === 1 ){
      return { aMap: null,
        sProblem: sPath + ": retired per-tag module map; run concord propose-modules --prompt and apply the directory-root migration",
        bMissing: false, sPath };
    }
    if( !aMap || typeof aMap !== "object" || Array.isArray( aMap )
      || aMap.schema_version !== 2 || !Array.isArray( aMap.modules )
      || !Array.isArray( aMap.retired_modules || [])
      || aMap.reviewed_external_dependencies !== undefined
        && !Array.isArray( aMap.reviewed_external_dependencies )
      || aMap.modules.some(( aModule ) => aModule?.source_files !== undefined
        && (!Array.isArray( aModule.source_files )
          || aModule.source_files.some(( sSource ) => typeof sSource !== "string")))
    ){
      return { aMap: null, sProblem: sPath + ": invalid module-map schema",
        bMissing: false, sPath };
    }
    return { aMap, sProblem: null, bMissing: false, sPath };
  }
  catch( e ){
    return { aMap: null,
      sProblem: sPath + ": invalid or unreadable JSON (" + e.message + ")",
      bMissing: false, sPath };
  }
};

// @implements s-x6q3va
// @implements s-f4w8n2
// @implements s-y6p2c4
// @implements s-0842a8
// @implements s-t4n8w2
// @implements s-b77f27
// @implements s-r6w2qy
// @implements s-a7n4kz
// @implements s-q8c4m6
// @implements s-7ad418
// @implements s-755698
// @implements s-55ace7
// @implements s-bae177
// @implements s-bb4aa3
// @implements s-v7qc2x
// @implements s-a9m6k3
// @implements s-c3r9vt
// @implements s-r4v8n2
// @implements s-x6p3m9
// @implements s-b7k2w4
// @implements s-9c3a7f
// @implements s-4d8b1c
// @implements s-4z8c1m
// @implements s-4z8c1r
// @implements s-bnd015
// @implements s-bnd017
// @implements s-y6c4p8
// @implements s-p8x4m2
// @implements s-m9r4w2
// @implements s-p3v7k1
// @implements s-t8q2m5
// @implements s-bnd014
// @implements s-4z8c1s
// @implements s-6g7x4p
// @implements s-6g7x4q
// @implements s-6g7x4r
// @implements s-6g7x5i
// @implements s-6g7x4u
// @implements s-6g7x5m
// @implements s-4z8c1t
// @implements s-9d8f93
// @implements s-6647e7
// @implements s-eed545
// @implements s-d94f7c
// @implements s-f658c1
// @implements s-fa5b45
// @tested-by #ut-mvld01
// @tested-by #ut-mvld02
// @tested-by #ut-mvld16
// @tested-by #ut-mvld03
// @tested-by #ut-mvld04
// @tested-by #ut-mvld05
// @tested-by #ut-gitpr7
// @tested-by #ut-gitpr8
// @tested-by #ut-gpr011
// @tested-by #ut-gpr015
// @tested-by #ut-mvld13
// @tested-by #ut-mvld14
// @tested-by #ut-1olvas
// @tested-by #ut-b7xbyw
// @tested-by #ut-yhtdmc
// @tested-by #ut-mvld17
// @tested-by #ut-mvld18
// @tested-by #ut-gitp10
// @implements s-xpvyrx
// @implements s-gexzl9
// @implements s-qh7ynb
// @tested-by #ut-mdval1
// #im-20064303
const faValidateModuleMap = ( aModel, aModuleMap, aOptions = {}) => {
  const vaIssue = [];
  const bImplicitWholeProject = aOptions.bImplicitWholeProject === true
    || Array.isArray( aModuleMap?.modules ) && aModuleMap.modules.length === 0;
  if( bImplicitWholeProject ){
    aModuleMap = {
      ...( aModuleMap || {}), schema_version: 2,
      modules: [{ id: "implicit-whole-project", name: "Whole Project",
        purpose: "Validation boundary for a project without accepted modules.",
        directory: ".", dependencies: [] }]
    };
  }
  const fIssue = ( code, message, aExtra = {}) => vaIssue.push({
    code, message, module_ids: [], path: null, line: null, artifact_id: null,
    ...aExtra
  });
  if( !aModuleMap || aModuleMap.schema_version !== 2
    || !Array.isArray( aModuleMap.modules )
  ){
    fIssue( "module-map-shape",
      "accepted module map must use schema version 2 and contain module directories" );
    return { bValid: false, vaIssue, vaUnassigned: {
      specification_ids: [], implementation_ids: [], unit_test_ids: [],
      integration_test_ids: []
    }, vaDependency: [], vaUnexaminedDependency: [],
    vaExternalDependency: [], vaReviewedExternalDependency: [], vaCycles: [] };
  }

  const sRoot = path.resolve( aOptions.sRoot || process.cwd());
  const aFiles = aModel.aFiles;
  ( aFiles?.vaProjectBoundaryIssue || []).forEach(( aBoundary ) => {
    fIssue( aBoundary.code || "project-boundary",
      aBoundary.message || "invalid child project boundary", {
        path: aBoundary.path || null, project_id: aBoundary.project_id || null
      });
  });
  const vaChildValidation = faValidateChildProjects(
    aFiles, aOptions.fSpawnChild || spawnSync
  );
  vaChildValidation.filter(( aChild ) => aChild.status !== "valid"
    && aChild.status !== "optional-missing").forEach(( aChild ) => {
    fIssue( "child-project-validation",
      `${aChild.path} child project ${aChild.project_id} is ${aChild.status}`
        + ( aChild.problem ? `: ${aChild.problem}` : "" ), {
          path: aChild.path, project_id: aChild.project_id
        });
  });
  const maModule = new Map();
  const maDirectoryOwner = new Map();
  const maSourceOwner = new Map();
  const vaDirectory = [];
  aModuleMap.modules.forEach(( aModule, nModule ) => {
    if( !aModule || typeof aModule !== "object" || Array.isArray( aModule )){
      fIssue( "module-shape", `modules[${nModule}] must be an object` ); return;
    }
    const { id, name, purpose, directory } = aModule;
    if( typeof id !== "string" || !( bImplicitWholeProject
      && id === "implicit-whole-project" ) && !/^module-[a-f0-9]{16}$/u.test( id )){
      fIssue( "module-id", `modules[${nModule}] needs a stable module id` ); return;
    }
    if( maModule.has( id )){
      fIssue( "duplicate-module-id", `module id ${id} is duplicated`, { module_ids: [ id ] });
      return;
    }
    if( typeof name !== "string" || !name.trim()
      || name.trim().split( /\s+/u ).length > 4
    ){
      fIssue( "module-name", `${id} needs a one-to-four-word name`, { module_ids: [ id ] });
    }
    if( typeof purpose !== "string" || !purpose.trim()){
      fIssue( "module-purpose", `${id} needs a purpose`, { module_ids: [ id ] });
    }
    if( typeof directory !== "string" || !directory.trim()
      || path.posix.isAbsolute( directory )
      || fsPosix( directory ).split( "/" ).includes( ".." )
      || !bImplicitWholeProject && fsPosix( directory ) === "."
      || !( bImplicitWholeProject && fsPosix( directory ) === "." )
        && fsPosix( directory ).split( "/" ).some(( sPart ) => !sPart || sPart === "." )
      || fsPosix( directory ) !== directory.replace( /\\/g, "/" ).replace( /\/$/, "" )
    ){
      fIssue( "module-directory", `${id} needs a project-relative root directory`, {
        module_ids: [ id ], path: typeof directory === "string" ? directory : null
      });
      return;
    }
    const sDirectory = fsPosix( directory ).replace( /\/$/u, "" );
    if( aModule.parent_module_id !== undefined
      && ( typeof aModule.parent_module_id !== "string"
        || !/^module-[a-f0-9]{16}$/u.test( aModule.parent_module_id )
        || aModule.parent_module_id === id )
    ){
      fIssue( "module-parent-reference", `${id}.parent_module_id must name a different stable module id`, {
        module_ids: [ id ], path: sDirectory
      });
    }
    const aDelegatedChild = ( aFiles?.vaChildProjectStatus || []).find(( aChild ) => (
      fsPosix( aChild.path ) === sDirectory && aChild.module_id === id
    ));
    for( const aChild of bImplicitWholeProject ? [] : aFiles?.vaChildProjectStatus || [] ){
      const sChildPath = fsPosix( aChild.path );
      if( fbInside( sChildPath, sDirectory ) || fbInside( sDirectory, sChildPath )){
        if( aDelegatedChild && sChildPath === sDirectory ){ continue; }
        fIssue( "module-child-boundary-overlap",
          `${sDirectory} overlaps child project root ${sChildPath}`,
          { module_ids: [ id ], path: sChildPath, project_id: aChild.project_id });
      }
    }
    const sAbsolute = path.resolve( sRoot, sDirectory );
    if( !bImplicitWholeProject
      && ( sAbsolute === sRoot || !sAbsolute.startsWith( sRoot + path.sep ))){
      fIssue( "module-directory", `${id} directory must be below the project root`, {
        module_ids: [ id ], path: sDirectory
      });
      return;
    }
    let sWalk = sRoot, bSymlink = false;
    for( const sPart of bImplicitWholeProject ? [] : sDirectory.split( "/" )){
      sWalk = path.join( sWalk, sPart );
      try {
        if( fs.lstatSync( sWalk ).isSymbolicLink()){ bSymlink = true; break; }
      }
      catch( e ){
        if( e.code !== "ENOENT" ){ bSymlink = true; break; }
      }
    }
    if( bSymlink ){
      fIssue( "module-directory", `${id} directory traverses a symbolic link`, {
        module_ids: [ id ], path: sDirectory
      });
      return;
    }
    if( /^module-[a-f0-9]{16}$/u.test( path.posix.basename( sDirectory ))){
      fIssue( "legacy-module-directory",
        `${sDirectory} uses a hash-based module directory; run concord migrate module-directories`,
        { module_ids: [ id ], path: sDirectory });
    }
    maModule.set( id, { ...aModule, directory: sDirectory });
    const vaSourceFile = aModule.source_files ?? [];
    if( !Array.isArray( vaSourceFile )
      || vaSourceFile.some(( sPath ) => typeof sPath !== "string" || !sPath.trim())
    ){
      fIssue( "module-source-files", `${id}.source_files must be an array of project-relative file paths`, {
        module_ids: [ id ], path: sDirectory
      });
    } else {
      const vsSourcePath = new Set();
      vaSourceFile.forEach(( sRawPath ) => {
        const sSourcePath = fsPosix( sRawPath );
        if( !sSourcePath || path.posix.isAbsolute( sSourcePath )
          || sSourcePath === "." || sSourcePath.split( "/" ).includes( ".." )
        ){
          fIssue( "module-source-files", `${id} has an invalid source file path ${sRawPath}`, {
            module_ids: [ id ], path: sRawPath
          });
          return;
        }
        if( vsSourcePath.has( sSourcePath )){
          fIssue( "module-source-files", `${id} lists ${sSourcePath} more than once`, {
            module_ids: [ id ], path: sSourcePath
          });
          return;
        }
        vsSourcePath.add( sSourcePath );
        const sPrior = maSourceOwner.get( sSourcePath );
        if( sPrior ){
          fIssue( "shared-file", `${sSourcePath} is assigned to multiple module source lists`, {
            module_ids: [ sPrior, id ].sort(), path: sSourcePath,
            vaArtifact: []
          });
          return;
        }
        maSourceOwner.set( sSourcePath, id );
        if( !fs.existsSync( path.join( sRoot, sSourcePath ))
          || !fs.statSync( path.join( sRoot, sSourcePath )).isFile()
        ){
          fIssue( "missing-module-source-file", `${sSourcePath} is not an existing file`, {
            module_ids: [ id ], path: sSourcePath
          });
        }
      });
    }
    if( aDelegatedChild && ( aModule.source_files || []).length ){
      fIssue( "delegated-module-source-files",
        `${id} is backed by child project ${aDelegatedChild.project_id} and cannot list parent-owned source_files`,
        { module_ids: [ id ], path: sDirectory, project_id: aDelegatedChild.project_id });
    }
    vaDirectory.push({ id, directory: sDirectory,
      parent_module_id: aModule.parent_module_id || null });
    maDirectoryOwner.set( id, sDirectory );
    const sAbsoluteDirectory = path.join( sRoot, sDirectory );
    if( !bImplicitWholeProject && ( !fs.existsSync( sAbsoluteDirectory )
      || !fs.statSync( sAbsoluteDirectory ).isDirectory()
    )){
      fIssue( "missing-module-directory", `${sDirectory} is not an existing directory`, {
        module_ids: [ id ], path: sDirectory
      });
    }
    if( !Array.isArray( aModule.dependencies || [] )
      || ( aModule.dependencies || []).some(( sDep ) => typeof sDep !== "string" )
    ){
      fIssue( "module-dependencies", `${id}.dependencies must be an array of module ids`, {
        module_ids: [ id ], path: sDirectory
      });
    }
  });
  const maHierarchyState = new Map();
  const fCheckHierarchy = ( sId, vaStack = []) => {
    if( maHierarchyState.get( sId ) === 2 ){ return; }
    if( maHierarchyState.get( sId ) === 1 ){
      const vaCycle = vaStack.slice( vaStack.indexOf( sId )).concat( sId );
      fIssue( "module-parent-cycle", `module parent cycle: ${vaCycle.join( " -> " )}`, {
        module_ids: Array.from( new Set( vaCycle.slice( 0, -1 )))
      });
      return;
    }
    const aModule = maModule.get( sId );
    if( !aModule ){ return; }
    maHierarchyState.set( sId, 1 );
    const sParentId = aModule.parent_module_id || null;
    if( sParentId ){
      const aParent = maModule.get( sParentId );
      if( !aParent ){
        fIssue( "module-parent-missing", `${sId} names missing parent module ${sParentId}`, {
          module_ids: [ sId, sParentId ], path: aModule.directory
        });
      } else {
        fCheckHierarchy( sParentId, vaStack.concat( sId ));
        const sExpectedPrefix = aParent.directory.replace( /\/$/u, "" ) + "/modules/";
        const sRemainder = aModule.directory.startsWith( sExpectedPrefix )
          ? aModule.directory.slice( sExpectedPrefix.length ) : "";
        if( !sRemainder || sRemainder.includes( "/" )){
          fIssue( "invalid-module-nesting",
            `${sId} must be a direct private child under ${sParentId}/modules/<slug>`, {
              module_ids: [ sId, sParentId ], path: aModule.directory
            });
        }
      }
    }
    maHierarchyState.set( sId, 2 );
  };
  maModule.forEach(( aModule, sId ) => fCheckHierarchy( sId ));
  for( let nLeft = 0; nLeft < vaDirectory.length; nLeft++ ){
    for( let nRight = nLeft + 1; nRight < vaDirectory.length; nRight++ ){
      const aLeft = vaDirectory[ nLeft ], aRight = vaDirectory[ nRight ];
      const aNested = fbInside( aRight.directory, aLeft.directory )
        ? aRight : fbInside( aLeft.directory, aRight.directory ) ? aLeft : null;
      if( !aNested ){ continue; }
      const aNearest = aNested === aRight ? aLeft : aRight;
      let sAncestor = aNested.parent_module_id;
      const vsSeen = new Set();
      while( sAncestor && sAncestor !== aNearest.id && !vsSeen.has( sAncestor )){
        vsSeen.add( sAncestor );
        sAncestor = maModule.get( sAncestor )?.parent_module_id || null;
      }
      if( sAncestor !== aNearest.id ){
        fIssue( "overlapping-module-directories",
          `${aNested.directory} overlaps ${aNearest.directory} without naming it as its direct parent`, {
            module_ids: [ aNested.id, aNearest.id ], path: aNested.directory
          });
      }
    }
  }
  for( const aChild of aFiles?.vaChildProjectStatus || [] ){
    if( !aChild.module_id || bImplicitWholeProject ){ continue; }
    const aParentModule = maModule.get( aChild.module_id );
    if( !aParentModule ){
      fIssue( "child-module-mismatch",
        `child project ${aChild.project_id} names parent module ${aChild.module_id}, but that module is absent from the parent map`,
        { module_ids: [ aChild.module_id ], path: aChild.path, project_id: aChild.project_id });
      continue;
    }
    if( fsPosix( aParentModule.directory ) !== fsPosix( aChild.path )
      || ( aParentModule.source_files || []).length
    ){
      fIssue( "child-module-mismatch",
        `parent module ${aChild.module_id} must use child root ${aChild.path} and have no parent-owned source_files`,
        { module_ids: [ aChild.module_id ], path: aChild.path, project_id: aChild.project_id });
    }
    const vaChildModule = ( aChild.aModuleMap?.modules || []).filter(( aModule ) => (
      aModule?.id === aChild.module_id
    ));
    if( aChild.aModuleMap?.modules?.length
      && ( vaChildModule.length !== 1 || vaChildModule[ 0 ]?.name !== aParentModule.name )){
      fIssue( "child-module-mismatch",
        `child project ${aChild.project_id} must contain exactly one module ${aChild.module_id} named ${aParentModule.name}`,
        { module_ids: [ aChild.module_id ], path: aChild.path, project_id: aChild.project_id });
    }
  }
  maSourceOwner.forEach(( sOwner, sPath ) => {
    vaDirectory.filter(( aDirectory ) => fbInside( sPath, aDirectory.directory )
      && aDirectory.id !== sOwner).forEach(( aDirectory ) => {
      fIssue( "overlapping-module-source", `${sPath} is assigned to ${sOwner} but lies inside ${aDirectory.id}`, {
        module_ids: [ sOwner, aDirectory.id ].sort(), path: sPath
      });
    });
  });
  const faModuleForPath = ( sRawPath ) => {
    const sPath = fsPosix( sRawPath );
    const vaOwner = vaDirectory.filter(( aEntry ) => (
      bImplicitWholeProject && aEntry.directory === "."
        ? !( aFiles?.vaChildProjectStatus || []).some(( aChild ) => (
          fbInside( sPath, fsPosix( aChild.path ))
        ))
        : fbInside( sPath, aEntry.directory )
    )).sort(( aA, aB ) => aA.directory.length - aB.directory.length );
    const sSourceOwner = maSourceOwner.get( sPath );
    if( sSourceOwner ){ return sSourceOwner; }
    return vaOwner.length ? vaOwner[ vaOwner.length - 1 ].id : null;
  };
  ( aModel.vaGeneratedOutput || []).forEach(( aGenerated ) => {
    const sOutput = fsPosix( aGenerated.path );
    const vaSource = aGenerated.source_paths || [];
    if( vaSource.length !== 1 || !aGenerated.source_path ){
      fIssue( "generated-source-reference",
        `${sOutput} must contain exactly one @concord-generated-from source path`, {
          path: sOutput, line: aGenerated.marker_lines?.[ 0 ] || null
        });
      return;
    }
    const sSource = fsPosix( aGenerated.source_path );
    if( !sSource || path.posix.isAbsolute( sSource )
      || sSource === "." || sSource.split( "/" ).includes( ".." )
    ){
      fIssue( "generated-source-reference",
        `${sOutput} has an invalid generated source path ${aGenerated.source_path}`, {
          path: sOutput, line: aGenerated.marker_lines?.[ 0 ] || null
        });
      return;
    }
    const sSourceAbsolute = path.join( sRoot, sSource );
    if( !fs.existsSync( sSourceAbsolute ) || !fs.statSync( sSourceAbsolute ).isFile()){
      fIssue( "generated-source-reference",
        `${sOutput} names missing source file ${sSource}`, {
          path: sOutput, line: aGenerated.marker_lines?.[ 0 ] || null
        });
      return;
    }
    const sOwner = faModuleForPath( sSource );
    if( !sOwner ){
      fIssue( "generated-source-reference",
        `${sOutput} source ${sSource} does not belong to exactly one module`, {
          path: sOutput, line: aGenerated.marker_lines?.[ 0 ] || null,
          module_ids: []
        });
    }
    if( !aGenerated.tags_match ){
      fIssue( "generated-tags-mismatch",
        `${sOutput} copied Concord tags do not match source ${sSource}`, {
          path: sOutput, line: aGenerated.marker_lines?.[ 0 ] || null,
          module_ids: sOwner ? [ sOwner ] : []
        });
    }
  });
  const maSpec = new Map();
  ( aModel.vaMarker || []).filter(( aMarker ) => aMarker.sType === "s"
    && aMarker.sId && !aMarker.bMalformed && !aMarker.bPlaceholder
  ).forEach(( aMarker ) => maSpec.set( aMarker.sId, {
    path: fsPosix( aMarker.sPath ), line: aMarker.nLine || aMarker.nStartLine || null,
    module_id: faModuleForPath( aMarker.sPath )
  }));
  const vaRegion = faImplementationRegions( aModel );
  const maImplementation = new Map( vaRegion.map(( aRegion ) => {
    const sId = "#im-" + String( aRegion.implementation_id ).replace( /^#?im-/u, "" );
    return [ sId, { path: fsPosix( aRegion.path ), line: aRegion.start_line || null,
      module_id: faModuleForPath( aRegion.path ), aRegion } ];
  }));
  const vaCall = ( aModel.vaCallTest || []).filter(( aCall ) => (
    aCall.sKind === "test" && aCall.sUnitId
  ));
  const maUnit = new Map(), maIntegration = new Map();
  vaCall.forEach(( aCall ) => {
    const sPath = fsPosix( aCall.sPath );
    const aLocation = { path: sPath, line: aCall.nFirstLine || aCall.nLine || null,
      module_id: aCall.sTestKind === "unit" ? faModuleForPath( sPath ) : null,
      aCall };
    if( aCall.sTestKind === "unit" ){
      maUnit.set( fsUnitTag( aCall ), aLocation );
    } else if( aCall.sTestKind === "integration" ){
      const sId = aCall.sUnitId.startsWith( "#" ) ? aCall.sUnitId : "#" + aCall.sUnitId;
      maIntegration.set( sId, aLocation );
    }
  });

  const faUnassigned = ( maArtifact ) => Array.from( maArtifact.entries())
    .filter(( [ , aLocation ]) => !aLocation.module_id )
    .map(([ sId ]) => sId ).sort();
  const vaUnassigned = {
    specification_ids: faUnassigned( maSpec ),
    implementation_ids: faUnassigned( maImplementation ),
    unit_test_ids: faUnassigned( maUnit ),
    integration_test_ids: Array.from( maIntegration.keys()).sort()
  };
  const fReportUnassigned = ( sField, maArtifact ) => {
    faUnassigned( maArtifact ).forEach(( sId ) => {
      const aLocation = maArtifact.get( sId );
      fIssue( "unassigned-artifact", `${sId} is outside every module directory`, {
        artifact_id: sId, field: sField, path: aLocation.path, line: aLocation.line
      });
    });
  };
  fReportUnassigned( "specification_ids", maSpec );
  fReportUnassigned( "implementation_ids", maImplementation );
  fReportUnassigned( "unit_test_ids", maUnit );

  const fCross = ( sSourceId, sSourcePath, sTargetId, aTarget, sRelation ) => {
    const sFrom = faModuleForPath( sSourcePath );
    const sTo = aTarget?.module_id || null;
    if( sFrom && sTo && sFrom !== sTo ){
      fIssue( "cross-module-relationship",
        `${sSourceId} ${sRelation} ${sTargetId} across module directories`, {
          module_ids: [ sFrom, sTo ].sort(), artifact_id: sSourceId,
          path: aTarget.path || fsPosix( sSourcePath ), line: aTarget.line || null,
          target_id: sTargetId, target_path: aTarget.path || null
        });
    }
  };
  vaRegion.forEach(( aRegion ) => {
    const sImpl = "#im-" + String( aRegion.implementation_id ).replace( /^#?im-/u, "" );
    ( aRegion.specification_ids || []).forEach(( sId ) => {
      fCross( sImpl, aRegion.path, sId, maSpec.get( sId ), "implements" );
    });
    ( aRegion.test_unit_ids || []).forEach(( sIdRaw ) => {
      const sId = sIdRaw.startsWith( "#" ) ? sIdRaw : "#" + sIdRaw;
      const aUnit = maUnit.get( sId );
      if( aUnit ){ fCross( sImpl, aRegion.path, sId, aUnit, "tested-by" ); }
    });
  });
  maUnit.forEach(( aUnit, sUnitId ) => {
    ( aUnit.aCall.vaStmtLinked || []).filter(( aStmt ) => aStmt.sType === "s")
      .forEach(( aStmt ) => {
        fCross( sUnitId, aUnit.path, aStmt.sId, maSpec.get( aStmt.sId ), "proves" );
      });
  });

  const aDependencies = faDependenciesByFile( aModel );
  const vaDependency = [], vaProjectDependency = [];
  const maEdges = new Map( Array.from( maModule.keys(), ( sId ) => [ sId, new Set() ]));
  aDependencies.vaDependency.forEach(( aDependency ) => {
    const sSourcePath = fsPosix( aDependency.path );
    const sTargetPath = fsPosix( aDependency.target_path );
    const sFrom = faModuleForPath( sSourcePath );
    const sTo = faModuleForPath( sTargetPath );
    if( sFrom && sTo && sFrom !== sTo ){
      const aTargetModule = maModule.get( sTo );
      if( aTargetModule?.parent_module_id && aTargetModule.parent_module_id !== sFrom ){
        fIssue( "private-module-visibility",
          `${sFrom} cannot access private module ${sTo}; only its direct parent ${aTargetModule.parent_module_id} may depend on it`, {
            module_ids: [ sFrom, sTo, aTargetModule.parent_module_id ].sort(),
            path: sSourcePath, line: aDependency.line || null,
            target_path: sTargetPath
          });
      }
      maEdges.get( sFrom )?.add( sTo );
      vaDependency.push({ from: sFrom, to: sTo, path: sSourcePath,
        target_path: sTargetPath, line: aDependency.line || null,
        specifier: aDependency.specifier || null, kind: aDependency.kind || null });
    }
  });
  ( aDependencies.vaProjectDependency || []).forEach(( aDependency ) => {
    const sSourcePath = fsPosix( aDependency.path );
    const sFrom = faModuleForPath( sSourcePath );
    if( !sFrom ){
      fIssue( "unassigned-project-dependency",
        `dependency to child project ${aDependency.project_id} originates outside one parent module`, {
          path: sSourcePath, project_id: aDependency.project_id
        });
      return;
    }
    vaProjectDependency.push({ from_project_id: aModel.aFiles?.aConfig?.project_id || null,
      from: sFrom, to_project_id: aDependency.project_id,
      to: aDependency.target_module_id, path: sSourcePath,
      target_path: fsPosix( aDependency.target_path ),
      line: aDependency.line || null, specifier: aDependency.specifier || null,
      kind: aDependency.kind || null });
  });
  const vaCurrentUnexamined = aDependencies.vaUnexamined.filter(( aEvidence ) => (
    faModuleForPath( aEvidence.path )
  ));
  const maReviewedExternal = new Map();
  ( aModuleMap.reviewed_external_dependencies || []).forEach(( aReview, nReview ) => {
    if( !aReview || typeof aReview !== "object"
      || typeof aReview.rationale !== "string" || !aReview.rationale.trim()
      || !Number.isInteger( aReview.line ) || typeof aReview.path !== "string"
      || typeof aReview.reason !== "string"
    ){
      fIssue( "reviewed-dependency-shape",
        `reviewed_external_dependencies[${nReview}] needs path, line, reason, and rationale` );
      return;
    }
    const sKey = fsDependencyReviewKey( aReview );
    if( maReviewedExternal.has( sKey )){
      fIssue( "duplicate-reviewed-dependency",
        `reviewed external dependency ${aReview.path}:${aReview.line} is duplicated`, {
          path: fsPosix( aReview.path ), line: aReview.line
        });
      return;
    }
    maReviewedExternal.set( sKey, aReview );
  });
  const vsCurrentReview = new Set( vaCurrentUnexamined.map( fsDependencyReviewKey ));
  maReviewedExternal.forEach(( aReview ) => {
    if( !vsCurrentReview.has( fsDependencyReviewKey( aReview ))){
      fIssue( "stale-reviewed-dependency",
        `reviewed external dependency no longer matches current evidence at ${aReview.path}:${aReview.line}`,
        { path: fsPosix( aReview.path ), line: aReview.line });
    }
  });
  const vaReviewedExternalDependency = [];
  const vaUnexaminedDependency = vaCurrentUnexamined.filter(( aEvidence ) => (
    !maReviewedExternal.has( fsDependencyReviewKey({
      ...aEvidence, path: fsPosix( aEvidence.path )
    }))
  )).map(( aEvidence ) => {
    const sPath = fsPosix( aEvidence.path );
    const sSpecifier = aEvidence.sSpecifier || "<computed>";
    const sReason = aEvidence.sReason || "dependency could not be examined";
    const sModule = faModuleForPath( sPath );
    const aIssue = { code: "unexamined-dependency",
      message: `unexamined dependency ${sSpecifier}: ${sReason}`,
      module_ids: sModule ? [ sModule ] : [], path: sPath,
      line: aEvidence.nLine || null, artifact_id: null,
      specifier: sSpecifier, reason: sReason };
    vaIssue.push( aIssue );
    return { ...aEvidence, path: sPath, module_ids: aIssue.module_ids };
  });
  vaCurrentUnexamined.forEach(( aEvidence ) => {
    const sKey = fsDependencyReviewKey({ ...aEvidence, path: fsPosix( aEvidence.path ) });
    const aReview = maReviewedExternal.get( sKey );
    if( !aReview ){ return; }
    const sPath = fsPosix( aEvidence.path );
    vaReviewedExternalDependency.push({ ...aEvidence, path: sPath,
      line: aEvidence.nLine || null, specifier: aEvidence.sSpecifier || null,
      kind: aEvidence.sKind || null, reason: aEvidence.sReason,
      rationale: aReview.rationale,
      module_ids: [ faModuleForPath( sPath ) ].filter( Boolean ) });
  });
  const vaExternalDependency = ( aDependencies.vaExternal || [])
    .filter(( aEvidence ) => faModuleForPath( aEvidence.path ))
    .map(( aEvidence ) => ({ ...aEvidence,
      path: fsPosix( aEvidence.path ),
      module_ids: [ faModuleForPath( aEvidence.path ) ] }));

  const vaCycles = [];
  fvaStronglyConnected( Array.from( maModule.keys()), maEdges ).forEach(( vaComponent ) => {
    const bSelfLoop = vaComponent.length === 1
      && maEdges.get( vaComponent[ 0 ])?.has( vaComponent[ 0 ]);
    if( vaComponent.length < 2 && !bSelfLoop ){ return; }
    const vaCycle = faCycleForComponent( vaComponent, maEdges );
    if( !vaCycle ){ return; }
    const vaEdge = vaCycle.slice( 0, -1 ).map(( sFrom, n ) => {
      const sTo = vaCycle[ n + 1 ];
      return vaDependency.find(( aEntry ) => aEntry.from === sFrom && aEntry.to === sTo );
    }).filter( Boolean );
    const aFirst = vaEdge[ 0 ] || {};
    const aIssue = { code: "dependency-cycle",
      message: `module dependency cycle: ${vaCycle.join( " -> " )}`,
      module_ids: Array.from( new Set( vaCycle.slice( 0, -1 ))),
      path: aFirst.path || null, line: aFirst.line || null,
      artifact_id: null, cycle: vaCycle, vaEdge };
    vaIssue.push( aIssue ); vaCycles.push( aIssue );
  });

  return {
    bValid: vaIssue.length === 0, bImplicitWholeProject,
    vaIssue, vaUnassigned,
    vaDependency: vaDependency.sort(( aA, aB ) => (
      aA.from.localeCompare( aB.from ) || aA.to.localeCompare( aB.to )
        || aA.path.localeCompare( aB.path ) || ( aA.line || 0 ) - ( aB.line || 0 )
    )), vaUnexaminedDependency, vaExternalDependency,
    vaReviewedExternalDependency, vaCycles, vaChildValidation,
    vaProjectDependency: vaProjectDependency.sort(( aA, aB ) => (
      aA.from.localeCompare( aB.from ) || aA.to_project_id.localeCompare( aB.to_project_id )
        || String( aA.to || "" ).localeCompare( String( aB.to || "" ))
        || aA.path.localeCompare( aB.path )
    ))
  };
};

// @implements s-bb4aa3
// @tested-by #ut-mvld15
// #im-bcd272e6
const fsModuleValidationIssue = ( aIssue ) => {
  const sLocation = aIssue.path
    ? aIssue.path + ( aIssue.line ? ":" + aIssue.line : "" ) + "  " : "";
  const sModules = aIssue.module_ids?.length
    ? ` [${aIssue.module_ids.join( ", " )}]` : "";
  return `(66) ${sLocation}${aIssue.message}${sModules}`;
};

module.exports = {
  sModuleMapPath, faReadActiveModuleMap, faValidateModuleMap,
  fsModuleValidationIssue, faValidateChildProjects
};
