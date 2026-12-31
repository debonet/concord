"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsHash, fss, fsTestIdentityTag } = require( "../../concord-core/scripts/modularization-common.js" );
const { faImplementationRegions } = require( "../../concord-core/scripts/modularization-regions.js" );
const { faDependenciesByFile } = require( "../../concord-core/scripts/modularization-dependencies.js" );
const { faProposalContext } = require( "./modularization-proposal-context.js" );
const { faModuleDirectoryAssignments } = require( "./module-directory-paths.js" );

const fsPosix = ( sPath ) => typeof sPath === "string"
  ? path.posix.normalize( sPath.replace( /\\/g, "/" )) : "";
const faCycle = ( maEdges ) => {
  const maState = new Map(), vaStack = [], vaCycles = [];
  const fVisit = ( sId ) => {
    maState.set( sId, 1 ); vaStack.push( sId );
    for( const sNext of Array.from( maEdges.get( sId ) || []).sort()){
      if( maState.get( sNext ) === 1 ){
        vaCycles.push( vaStack.slice( vaStack.indexOf( sNext )).concat( sNext ));
      } else if( maState.get( sNext ) !== 2 ){ fVisit( sNext ); }
    }
    vaStack.pop(); maState.set( sId, 2 );
  };
  Array.from( maEdges.keys()).sort().forEach(( sId ) => {
    if( !maState.has( sId )){ fVisit( sId ); }
  });
  return vaCycles;
};
const fsSortedJson = ( aValue ) => JSON.stringify( aValue );
const faCanonical = ( aValue ) => Array.isArray( aValue )
  ? aValue.map( faCanonical )
  : aValue && typeof aValue === "object"
    ? Object.fromEntries( Object.keys( aValue ).sort().map(( sKey ) => [
      sKey, faCanonical( aValue[ sKey ])
    ]))
    : aValue;
const faStrings = ( aValue ) => Array.isArray( aValue )
  && aValue.every(( sValue ) => typeof sValue === "string" && sValue.length > 0 );
const fsSplitId = ( sId ) => typeof sId === "string" ? sId.replace( /^#/, "" ) : "";
const fbGenericSpecDestination = ( sPath ) => {
  const sBase = path.posix.basename( sPath, path.posix.extname( sPath ) ).toLowerCase();
  const vsPart = sPath.toLowerCase().split( "/" );
  return /^(?:repartitioned|misc|miscellaneous|other|catch-?all|generated|generated-specs?)$/.test( sBase )
    || vsPart.some(( sPart ) => /^(?:repartitioned|misc|miscellaneous|other|catch-?all|generated|generated-specs?)$/.test( sPart ))
    || /^(?:[a-f0-9]{8,64}|module-[a-f0-9]{16}|spec-[a-f0-9]{8,64})$/.test( sBase );
};

// @implements s-640095
// @implements s-8b01e5
// @implements s-1j1f2g
// @implements s-6ccnwp
// @implements s-c2x27z
// @implements s-vj5r0x
// @implements s-3kzmb4
// @implements s-789134
// @implements s-3fd4a2
// @implements s-af135d
// @implements s-f6q2ra
// @implements s-h4j8qp
// @implements s-j6t3wv
// @implements s-p3m8yz
// @implements s-b8e94b
// @implements s-720784
// @implements s-8dd373
// @implements s-453d53
// @implements s-316756
// @implements s-bfe849
// @implements s-85ba05
// @implements s-pz8x64
// @tested-by #ut-pmod01
// @implements s-4d13b9
// @implements s-qj4s12
// @implements s-7j7fsr
// @implements s-b6c50a
// @implements s-a2d141
// @implements s-5e58k8
// @implements s-t1h78p
// @implements s-1c1f4c
// @implements s-4d7n2f
// @implements s-ec1e2c
// @implements s-8a998f
// @implements s-470c96
// @implements s-u4k8n2
// @implements s-9b43e7
// @implements s-m7x3a1
// @implements s-gy3324
// @implements s-f2d815
// @implements s-vn2k7f
// @implements s-4j81xk
// @implements s-pz3md8
// @implements s-jx51kn
// @implements s-21eb21
// @implements s-aa3e22
// @implements s-4c9830
// @implements s-8n7r4q
// @implements s-54ecb4
// @implements s-54ecb5
// @implements s-61bba2
// @implements s-kpsul4
// @implements s-c29903
// @implements s-4kyj0d
// @implements s-ef6a7f
// @implements s-b222c7
// @implements s-gc0k3u
// @implements s-6g7x57
// @implements s-6g7x58
// @implements s-6g7x59
// @implements s-6g7x5a
// @implements s-6g7x5o
// @implements s-6g7x5r
// @implements s-6g7x5q
// @implements s-6g7x5f
// @implements s-6g7x5g
// @tested-by #ut-vp8k2d
// @tested-by #ut-m3c8qv
// @tested-by #ut-ppath1
// @tested-by #ut-pcyc1a
// @tested-by #ut-ppv2a1
// @tested-by #ut-t1h78p
// @tested-by #ut-sta1e1
// @tested-by #ut-idvl91
// @tested-by #ut-kxr6p0
// @tested-by #ut-qm6x3a
// @tested-by #ut-8g4n2c
// @tested-by #ut-4q3j2r
// @tested-by #ut-g4z2mp
// @tested-by #ut-pcyc2a
// @tested-by #ut-pmiss1
// @tested-by #ut-x5z3ma
// @tested-by #ut-n6q4bw
// @tested-by #ut-q7r4m2
// @tested-by #ut-9mx2rc
// @tested-by #ut-v5r6c2
// @tested-by #ut-rdyn1a
// @tested-by #ut-v5r6c2
// @tested-by #ut-5p2z1a
// @tested-by #ut-pmod01
// @tested-by #ut-mp0100
// @tested-by #ut-gpr012
// #im-036ec9d1
const faProposalValidation = ( aModel, aProposal, aOptions = {}) => {
  const vaIssue = [];
  const fIssue = ( code, message, extra = {}) => vaIssue.push({ code, message, ...extra });
  const sScopedModule = aOptions.sModule || aProposal?.scope?.module_id || null;
  const { aContext, sProjectFingerprint } = faProposalContext( aModel, {
    ...aOptions, sModule: sScopedModule
  });
  const vaImplementation = faImplementationRegions( aModel );
  const aDependency = faDependenciesByFile( aModel );
  const fInvalid = () => ({ bValid: false, bComplete: false, vaIssue, aContext });
  if( !aProposal || typeof aProposal !== "object" || Array.isArray( aProposal )){
    return { bValid: false, bComplete: false, vaIssue: [{ code: "proposal-shape",
      message: "proposal must be a JSON object" }], aContext };
  }
  if( aProposal.schema_version !== 3 ){
    fIssue( "schema-version", "schema_version must be 3" );
  }
  if( aProposal.project_fingerprint !== sProjectFingerprint ){
    fIssue( "stale-fingerprint", "proposal project_fingerprint does not match the current index",
      { expected: sProjectFingerprint, received: aProposal.project_fingerprint || null });
  }
  const vsArrays = [ "modules", "integration_test_ids", "unclassified_test_ids",
    "unexamined_dependencies", "remediation_tasks", "cycle_resolution_plans" ];
  vsArrays.forEach(( sKey ) => {
    if( !Array.isArray( aProposal[ sKey ] )){
      fIssue( "field-shape", sKey + " must be an array", { field: sKey });
    }
  });
  const vaReviewedExternal = aProposal.reviewed_external_dependencies || [];
  if( !Array.isArray( vaReviewedExternal )){
    fIssue( "field-shape",
      "reviewed_external_dependencies must be an array when provided",
      { field: "reviewed_external_dependencies" }
    );
  } else {
    const fsDependencyKey = ( aEntry ) => JSON.stringify([
      fsPosix( aEntry.path ), aEntry.line,
      aEntry.kind || null, aEntry.specifier || null, aEntry.reason
    ]);
    const vsEvidence = new Set( aContext.unexamined_dependencies.map( fsDependencyKey ));
    const vsReviewed = new Set();
    vaReviewedExternal.forEach(( aEntry, nEntry ) => {
      if( !aEntry || typeof aEntry !== "object"
        || typeof aEntry.path !== "string" || !Number.isInteger( aEntry.line )
        || typeof aEntry.reason !== "string"
        || typeof aEntry.rationale !== "string" || !aEntry.rationale.trim()
        || !( aEntry.specifier === null || typeof aEntry.specifier === "string" )
        || !( aEntry.kind === null || typeof aEntry.kind === "string" )
      ){
        fIssue( "reviewed-dependency-shape",
          `reviewed_external_dependencies[${nEntry}] needs exact current evidence and a rationale`
        );
        return;
      }
      const sKey = fsDependencyKey( aEntry );
      if( !vsEvidence.has( sKey )){
        fIssue( "reviewed-dependency-evidence",
          `reviewed_external_dependencies[${nEntry}] does not match current scanner evidence`,
          { received: aEntry }
        );
      }
      if( vsReviewed.has( sKey )){
        fIssue( "duplicate-reviewed-dependency",
          `reviewed external dependency ${aEntry.path}:${aEntry.line} is duplicated`
        );
      }
      vsReviewed.add( sKey );
    });
  }
  if( aProposal.scope !== null && ( !aProposal.scope
    || typeof aProposal.scope !== "object"
    || aProposal.scope.kind !== "module"
    || typeof aProposal.scope.module_id !== "string" ) ){
    fIssue( "scope-shape", "scope must be null or a module scope with module_id" );
  }
  if(( aProposal.scope?.module_id || null ) !== ( aContext.scope?.module_id || null )){
    fIssue( "scope-mismatch", "proposal scope does not match the requested refinement scope",
      { expected: aContext.scope, received: aProposal.scope });
  }
  if( vaIssue.length ){ return fInvalid(); }
  if( aContext.scope_problem ){
    fIssue( "unknown-scope", aContext.scope_problem );
  }

  const vaMarker = ( aModel.vaMarker || []).filter(( aMarker ) => (
    aMarker.sType === "s" && !aMarker.bMalformed && !aMarker.bPlaceholder && aMarker.sId
  ));
  const maSpec = new Map( vaMarker.map(( aMarker ) => [ aMarker.sId, aMarker ]));
  const maRegion = new Map( vaImplementation.map(( aRegion ) => [
    "#im-" + String( aRegion.implementation_id ).replace( /^#?im-/, "" ), aRegion
  ]));
  const vaCall = ( aModel.vaCallTest || []).filter(( aCall ) => aCall.sKind === "test");
  const maTest = new Map();
  vaCall.forEach(( aCall ) => {
    if( !aCall.sUnitId ){ return; }
    const sKind = aCall.sTestKind || "unclassified";
    const sId = fsTestIdentityTag( aCall.sUnitId, sKind )
      || "#" + aCall.sUnitId.replace( /^#/, "" );
    maTest.set( sId, aCall );
  });
  const vsUnclassified = Array.from( maTest.entries())
    .filter(([, aCall]) => aCall.sTestKind === "unclassified"
      || /^#t-/.test( aCall.sUnitId || "" ))
    .map(([ sId ]) => sId).sort();
  const vsReceivedUnclassified = aProposal.unclassified_test_ids.slice().sort();
  if( fsSortedJson( vsReceivedUnclassified ) !== fsSortedJson( vsUnclassified )){
    fIssue( "unclassified-test-evidence",
      "unclassified_test_ids must exactly list current unclassified legacy tests",
      { expected: vsUnclassified, received: aProposal.unclassified_test_ids });
  }
  vsUnclassified.forEach(( sId ) => {
    const aCall = maTest.get( sId );
    fIssue( "unclassified-test", sId + " requires a human unit/integration classification",
      { id: sId, path: aCall?.sPath || null, line: aCall?.nFirstLine || null });
  });
  const vsIntegration = Array.from( maTest.entries())
    .filter(([, aCall]) => aCall.sTestKind === "integration")
    .map(([ sId ]) => sId).sort();
  if( fsSortedJson( aProposal.integration_test_ids.slice().sort())
    !== fsSortedJson( vsIntegration )){
    fIssue( "integration-test-evidence",
      "integration_test_ids must list every current integration test exactly once",
      { expected: vsIntegration, received: aProposal.integration_test_ids });
  }
  if( fsSortedJson( aProposal.unexamined_dependencies )
    !== fsSortedJson( aContext.unexamined_dependencies )){
    fIssue( "unexamined-dependency-evidence",
      "unexamined_dependencies must match current scanner evidence",
      { expected: aContext.unexamined_dependencies,
        received: aProposal.unexamined_dependencies });
  }
  const vaProjectDependency = aContext.project_dependencies || [];
  if( fsSortedJson( aProposal.project_dependencies || [] )
    !== fsSortedJson( vaProjectDependency )
  ){
    fIssue( "project-dependency-evidence",
      "project_dependencies must exactly preserve current parent-to-child dependency evidence",
      { expected: vaProjectDependency, received: aProposal.project_dependencies || [] });
  }
  const vsKnownArtifacts = new Set([
    ...maSpec.keys(), ...maRegion.keys(), ...maTest.keys()
  ]);
  const maArtifactPath = new Map();
  vaMarker.forEach(( aMarker ) => maArtifactPath.set( aMarker.sId, fsPosix( aMarker.sPath )));
  vaImplementation.forEach(( aRegion ) => maArtifactPath.set(
    "#im-" + String( aRegion.implementation_id ).replace( /^#?im-/, "" ),
    fsPosix( aRegion.path )
  ));
  maTest.forEach(( aCall, sId ) => maArtifactPath.set( sId, fsPosix( aCall.sPath )));
  const maModule = new Map();
  const maOwners = new Map();
  const fOwn = ( aModule, sKind, vsIds ) => ( vsIds || []).forEach(( sId ) => {
    const va = maOwners.get( sId ) || [];
    va.push({ module_id: aModule.id, kind: sKind }); maOwners.set( sId, va );
    if( !vsKnownArtifacts.has( sId )){
      fIssue( "unknown-artifact", aModule.id + " names unknown artifact " + sId,
        { id: sId, module_id: aModule.id, kind: sKind });
    }
  });
  const vsModuleField = [ "specification_ids", "implementation_ids", "unit_test_ids",
    "implementation_files", "unit_test_files", "dependencies" ];
  aProposal.modules.forEach(( aModule, nModule ) => {
    if( !aModule || typeof aModule !== "object" || Array.isArray( aModule )){
      fIssue( "module-shape", "modules[" + nModule + "] must be an object" ); return;
    }
    const { id, name, purpose } = aModule;
    if( typeof id !== "string" || !/^module-[a-f0-9]{16}$/.test( id )){
      fIssue( "module-id", "module id must be module- plus 16 lowercase hex characters" );
    } else if( maModule.has( id )){
      fIssue( "duplicate-module-id", "module id " + id + " is duplicated", { module_id: id });
    } else { maModule.set( id, aModule ); }
    if( typeof name !== "string" || name.trim() === ""
      || name.trim().split( /\s+/ ).length > 4 ){
      fIssue( "module-name", "module " + ( id || nModule ) + " needs a one-to-four-word name" );
    }
    const aOldModule = ( aOptions.aModuleMap?.modules || []).find(( aOld ) => aOld.id === id );
    const sSavedName = aOldModule?.name ?? aOptions.aNames?.[ id ] ?? null;
    if( sSavedName !== null && sSavedName !== name ){
      fIssue( "module-name-change", "module " + id
        + " keeps its saved name; use the explicit module naming command to change it",
      { module_id: id, saved_name: sSavedName, proposed_name: name });
    }
    if(( aOptions.aModuleMap?.retired_modules || []).some(( aOld ) => aOld.id === id )){
      fIssue( "retired-module-id", "retired module id " + id + " cannot be reused",
        { module_id: id });
    }
    if( typeof purpose !== "string" || !purpose.trim()){
      fIssue( "module-purpose", "module " + ( id || nModule ) + " needs a purpose" );
    }
    const bHasParentDirectory = Object.hasOwn( aModule, "parent_directory" );
    const bHasParentModule = Object.hasOwn( aModule, "parent_module_id" );
    if( aOldModule
      ? bHasParentDirectory || bHasParentModule !== Boolean( aOldModule.parent_module_id )
        || bHasParentModule && aModule.parent_module_id !== aOldModule.parent_module_id
      : bHasParentDirectory === bHasParentModule
      || bHasParentDirectory && ( typeof aModule.parent_directory !== "string"
        || !aModule.parent_directory.trim())
      || bHasParentModule && ( typeof aModule.parent_module_id !== "string"
        || !/^module-[a-f0-9]{16}$/u.test( aModule.parent_module_id )
        || aModule.parent_module_id === id )
    ){
      fIssue( "module-parent-shape",
        "module " + ( id || nModule ) + " must name exactly one configured parent_directory or parent_module_id",
      { module_id: id || null });
    }
    vsModuleField.forEach(( sKey ) => {
      if( !faStrings( aModule[ sKey ])
        || new Set( aModule[ sKey ]).size !== aModule[ sKey ].length ){
        fIssue( "module-field", id + "." + sKey + " must be an array of unique non-empty strings",
          { module_id: id, field: sKey });
      }
    });
    fOwn( aModule, "specification", aModule.specification_ids );
    fOwn( aModule, "implementation", aModule.implementation_ids );
    fOwn( aModule, "unit-test", aModule.unit_test_ids );
    ( aModule.unit_test_ids || []).forEach(( sId ) => {
      if( maTest.get( sId )?.sTestKind === "integration" ){
        fIssue( "integration-assigned", sId
          + " is an integration test and cannot be assigned as a module unit test",
        { module_id: id, id: sId });
      }
    });
  });
  if( aProposal.repository_boundary_recommendations !== undefined
    && !Array.isArray( aProposal.repository_boundary_recommendations )
  ){
    fIssue( "field-shape", "repository_boundary_recommendations must be an array when provided" );
  }
  const vaRepository = Array.isArray( aProposal.repository_boundary_recommendations )
    ? aProposal.repository_boundary_recommendations
    : aProposal.modules.map(( aModule ) => ({ module_id: aModule.id,
      kind: "directory", reason: "remains in the current parent repository",
      affected_dependencies: [] }));
  const maRepository = new Map();
  vaRepository.forEach(( aBoundary, nBoundary ) => {
    if( !aBoundary || typeof aBoundary !== "object"
      || typeof aBoundary.module_id !== "string"
      || ![ "directory", "git-subproject", "git-subproject-candidate" ].includes( aBoundary.kind )
      || typeof aBoundary.reason !== "string"
      || !Array.isArray( aBoundary.affected_dependencies )
      || aBoundary.affected_dependencies.some(( sPath ) => typeof sPath !== "string" || !sPath)
    ){
      fIssue( "repository-boundary-shape",
        `repository_boundary_recommendations[${nBoundary}] needs module_id, kind, reason, and affected_dependencies` );
      return;
    }
    if( maRepository.has( aBoundary.module_id )){
      fIssue( "repository-boundary-duplicate",
        `module ${aBoundary.module_id} has multiple repository-boundary recommendations` );
      return;
    }
    if( !maModule.has( aBoundary.module_id )){
      fIssue( "repository-boundary-module",
        `repository-boundary recommendation names unknown module ${aBoundary.module_id}` );
      return;
    }
    if( aBoundary.kind === "git-subproject-candidate"
      && ( !aBoundary.reason.trim() || aBoundary.affected_dependencies.length === 0 )
    ){
      fIssue( "repository-boundary-rationale",
        `Git-subproject candidate ${aBoundary.module_id} needs a reason and affected dependency paths` );
    }
    if( aBoundary.kind === "git-subproject" ){
      const aRegisteredChild = ( aContext.child_projects || []).find(( aChild ) => (
        aChild.module_id === aBoundary.module_id
      ));
      if( !aRegisteredChild ){
        fIssue( "repository-boundary-child",
          `git-subproject ${aBoundary.module_id} must match a registered child_projects entry` );
      } else if( aBoundary.project_id !== aRegisteredChild.project_id
        || aBoundary.path !== aRegisteredChild.path
      ){
        fIssue( "repository-boundary-child",
          `git-subproject ${aBoundary.module_id} must copy its registered project_id and path`, {
            expected: { project_id: aRegisteredChild.project_id, path: aRegisteredChild.path },
            received: { project_id: aBoundary.project_id || null, path: aBoundary.path || null }
          });
      }
    }
    maRepository.set( aBoundary.module_id, aBoundary );
  });
  maModule.forEach(( aModule, sModuleId ) => {
    if( !maRepository.has( sModuleId )){
      fIssue( "repository-boundary-missing",
        `module ${sModuleId} needs one repository-boundary recommendation` );
    }
  });
  ( aContext.child_projects || []).filter(( aChild ) => aChild.module_id )
    .forEach(( aChild ) => {
      const aProposed = maModule.get( aChild.module_id );
      const aBoundary = maRepository.get( aChild.module_id );
      if( !aProposed ){
        fIssue( "repository-boundary-child",
          `registered child ${aChild.project_id} is tied to module ${aChild.module_id}, which the proposal omitted` );
        return;
      }
      const aCurrent = ( aOptions.aModuleMap?.modules || []).find(( aModule ) => (
        aModule.id === aChild.module_id
      ));
      if( !aCurrent || aProposed.name !== aCurrent.name ){
        fIssue( "repository-boundary-child",
          `proposal must preserve the accepted id and semantic name for child-backed module ${aChild.module_id}` );
      }
      if( aBoundary?.kind !== "git-subproject"
        || aBoundary.project_id !== aChild.project_id || aBoundary.path !== aChild.path
      ){
        fIssue( "repository-boundary-child",
          `proposal must preserve registered child boundary ${aChild.project_id} at ${aChild.path} for ${aChild.module_id}` );
      }
    });
  const aModuleMap = aOptions.aModuleMap;
  const vaIndexedSpecPath = ( aModel.vaSpecParsed || []).map(( aFile ) => fsPosix( aFile.sPath ));
  const vaProposalSplitGroups = [
    ...( Array.isArray( aProposal.file_split_plan ) ? aProposal.file_split_plan : [])
      .flatMap(( aPlan ) => Array.isArray( aPlan?.artifact_groups )
        ? aPlan.artifact_groups : []),
    ...( Array.isArray( aProposal.remediation_tasks ) ? aProposal.remediation_tasks : [])
      .filter(( aTask ) => aTask?.kind === "file-split")
      .flatMap(( aTask ) => Array.isArray( aTask.artifact_groups )
        ? aTask.artifact_groups : [])
  ];
  const fAllowFirstMapRoot = ( aModule, sDirectory ) => !aModuleMap
    && vaProposalSplitGroups.some(( aGroup ) => {
      const sTarget = fsPosix( aGroup?.target_path || "" );
      return aGroup?.module_id === aModule.id
        && sTarget.startsWith( sDirectory + "/" )
        && vaIndexedSpecPath.includes( sTarget )
        && ( aGroup.artifact_ids || []).map( fsSplitId ).some(( sId ) => (
          maSpec.has( sId ) && ( maOwners.get( sId ) || []).some(( aOwner ) => (
            aOwner.module_id === aModule.id
          ))
        ));
    });
  const aDirectories = faModuleDirectoryAssignments(
    aProposal.modules, aModuleMap, aOptions.sRoot || process.cwd(),
    { fAllowExistingRoot: fAllowFirstMapRoot,
      vaParentDirectory: aModel.aFiles?.aConfig?.dirs_module_parent || [ "modules" ] }
  );
  aDirectories.vaIssue.forEach(( aIssue ) => fIssue(
    aIssue.code, aIssue.message, aIssue
  ));
  ( aOptions.aModuleMap?.modules || []).forEach(( aOld ) => {
    const aReceived = maModule.get( aOld.id );
    if( aReceived?.directory !== undefined && aReceived.directory !== aOld.directory ){
      fIssue( "module-directory-changed", "module " + aOld.id
        + " keeps its stored root; use concord migrate module-directories for an explicit rename",
      { module_id: aOld.id, expected: aOld.directory, received: aReceived.directory });
    }
  });
  const vaFatal = vaIssue.filter(( aIssue ) => [ "schema-version", "stale-fingerprint",
    "field-shape", "scope-shape", "scope-mismatch", "unknown-scope", "unknown-artifact", "module-shape",
    "module-id", "duplicate-module-id", "module-name", "module-purpose", "module-field",
    "module-name-change", "module-directory-changed", "module-directory-proposed",
    "module-slug", "module-parent", "module-parent-shape", "module-parent-missing",
    "module-parent-cycle", "module-parent-changed", "module-root-unsafe",
    "private-module-visibility", "retired-module-id", "unclassified-test",
    "unclassified-test-evidence", "integration-test-evidence", "integration-assigned",
    "unexamined-dependency-evidence", "artifact-path" ].includes( aIssue.code ));
  if( vaFatal.length ){ return fInvalid(); }

  const vaTasks = aProposal.remediation_tasks;
  if( Object.hasOwn( aProposal, "file_split_plan" )
    && !Array.isArray( aProposal.file_split_plan ) ){
    fIssue( "file-split-plan-shape", "file_split_plan must be an array when provided" );
  }
  const fTaskHas = ( sId, sKind = null ) => vaTasks.some(( aTask ) => (
    aTask && Array.isArray( aTask.artifact_ids ) && aTask.artifact_ids.includes( sId )
      && ( !sKind || aTask.kind === sKind )
  ));
  vaTasks.forEach(( aTask, nTask ) => {
    if( !aTask || typeof aTask !== "object" || typeof aTask.id !== "string"
      || !aTask.id || typeof aTask.kind !== "string" || !aTask.kind
      || !faStrings( aTask.artifact_ids ) || typeof aTask.description !== "string"
      || !aTask.description.trim() || typeof aTask.intended_result !== "string"
      || !aTask.intended_result.trim()
    ){
      fIssue( "remediation-task-shape", "remediation_tasks[" + nTask
        + "] needs unique id, kind, artifact_ids, description, and intended_result" );
    }
    if( aTask?.kind === "file-split" && ( typeof aTask.source_path !== "string"
      || !Array.isArray( aTask.artifact_groups ) )){
      fIssue( "file-split-task-shape", "file-split remediation needs source_path and artifact_groups",
        { task_id: aTask.id || null });
    }
    if( aTask?.kind === "file-split" && Array.isArray( aTask.artifact_groups )){
      const vsGroupIds = [];
      aTask.artifact_groups.forEach(( aGroup ) => {
        if( !aGroup || !faStrings( aGroup.artifact_ids )
          || typeof aGroup.target_path !== "string" || !aGroup.target_path
          || !( aGroup.module_id === null || typeof aGroup.module_id === "string" )
          || ![ "mechanical", "manual" ].includes( aGroup.application )
        ){
          fIssue( "file-split-group-shape", "file-split task groups need module_id, artifact_ids, target_path, and application",
            { task_id: aTask.id || null });
          return;
        }
        const sTarget = fsPosix( aGroup.target_path );
        if( path.posix.isAbsolute( aGroup.target_path )
          || sTarget.split( "/" ).includes( ".." ) ){
          fIssue( "file-split-target", "file-split target must stay inside the project",
            { task_id: aTask.id || null, target_path: aGroup.target_path });
        }
        aGroup.artifact_ids.forEach(( sId ) => {
          vsGroupIds.push( sId );
          if( !vsKnownArtifacts.has( sId ) || !maArtifactPath.has( sId )){
            fIssue( "unknown-artifact", "file-split task names unknown artifact " + sId,
              { task_id: aTask.id || null, id: sId });
          }
          const sOwner = maOwners.get( sId )?.[ 0 ]?.module_id;
          if(( aGroup.module_id || null ) !== ( sOwner || null )){
            fIssue( "file-split-owner", sId + " file-split group does not match its proposed owner",
              { task_id: aTask.id || null, id: sId,
                expected_module_id: sOwner || null, received_module_id: aGroup.module_id || null });
          }
        });
      });
      if( new Set( vsGroupIds ).size !== vsGroupIds.length
        || fsSortedJson( fss( vsGroupIds )) !== fsSortedJson( fss( aTask.artifact_ids || [] ))){
        fIssue( "file-split-task-artifacts", "file-split task artifact_ids must exactly match its groups",
          { task_id: aTask.id || null });
      }
    }
  });
  if( new Set( vaTasks.map(( aTask ) => aTask?.id ).filter(Boolean)).size
    !== vaTasks.length ){
    fIssue( "duplicate-remediation-task", "remediation task ids must be unique" );
  }

  const vaSpecSplitGroup = [
    ...( Array.isArray( aProposal.file_split_plan ) ? aProposal.file_split_plan : [])
      .flatMap(( aPlan ) => Array.isArray( aPlan?.artifact_groups )
        ? aPlan.artifact_groups : []),
    ...vaTasks.filter(( aTask ) => aTask?.kind === "file-split" )
      .flatMap(( aTask ) => aTask.artifact_groups || [])
  ].filter(( aGroup ) => Array.isArray( aGroup?.artifact_ids )
    && aGroup.artifact_ids.some(( sId ) => maSpec.has( fsSplitId( sId ))));
  const sRoot = aOptions.sRoot || null;
  const vaFileSplitPlan = Array.isArray( aProposal.file_split_plan )
    ? aProposal.file_split_plan : [];
  for( const aPlan of vaFileSplitPlan ){
    if( !aPlan || typeof aPlan.source_path !== "string"
      || !Array.isArray( aPlan.artifact_groups ) ){
      fIssue( "file-split-plan-entry-shape",
        "each file_split_plan entry must name a source_path and artifact_groups array",
        { source_path: aPlan?.source_path || null });
      continue;
    }
    const sSourcePath = fsPosix( aPlan.source_path );
    const vsExpected = [];
    for( const sId of maSpec.keys() ){
      if( maArtifactPath.get( sId ) === sSourcePath ){ vsExpected.push( sId ); }
    }
    vsExpected.sort();
    const vsReceived = [];
    for( const aGroup of aPlan.artifact_groups ){
      for( const sId of aGroup.artifact_ids || [] ){
        const sSplit = fsSplitId( sId );
        if( maSpec.has( sSplit )){ vsReceived.push( sSplit ); }
      }
    }
    vsReceived.sort();
    if( JSON.stringify( vsExpected ) !== JSON.stringify( vsReceived )
      || new Set( vsReceived ).size !== vsReceived.length ){
      fIssue( "file-split-statement-destinations",
        "file_split_plan entry must give every source specification statement exactly one explicit destination",
        { source_path: sSourcePath, expected: vsExpected, received: vsReceived });
    }
  }
  for( const aTask of vaTasks ){
    if( aTask?.kind !== "file-split" || typeof aTask.source_path !== "string"
      || !Array.isArray( aTask.artifact_groups ) ){ continue; }
    const sSourcePath = fsPosix( aTask.source_path );
    const vsExpected = [];
    for( const sId of maSpec.keys() ){
      if( maArtifactPath.get( sId ) === sSourcePath ){ vsExpected.push( sId ); }
    }
    vsExpected.sort();
    const vsReceived = [];
    for( const aGroup of aTask.artifact_groups ){
      for( const sId of aGroup.artifact_ids || [] ){
        const sSplit = fsSplitId( sId );
        if( maSpec.has( sSplit )){ vsReceived.push( sSplit ); }
      }
    }
    vsReceived.sort();
    if( JSON.stringify( vsExpected ) !== JSON.stringify( vsReceived )
      || new Set( vsReceived ).size !== vsReceived.length ){
      fIssue( "file-split-statement-destinations",
        "file-split task must give every source specification statement exactly one explicit destination",
        { source_path: sSourcePath, expected: vsExpected, received: vsReceived });
    }
  }
  for( const [ nGroup, aGroup ] of vaSpecSplitGroup.entries()){
    const sTarget = fsPosix( aGroup.target_path );
    const sModuleId = aGroup.module_id || null;
    for( const sId of ( aGroup.artifact_ids || []).map( fsSplitId )
      .filter(( sId ) => maSpec.has( sId )) ){
        const sOwner = maOwners.get( sId )?.[ 0 ]?.module_id || null;
        if( sOwner !== sModuleId ){
          fIssue( "file-split-owner", sId
            + " specification destination group does not match its proposed owner",
          { group: nGroup, id: sId, expected_module_id: sOwner,
            received_module_id: sModuleId });
        }
    }
    if( typeof aGroup.destination_reason !== "string" || !aGroup.destination_reason.trim() ){
      fIssue( "file-split-destination-reason",
        "specification split group needs a brief semantic destination_reason",
        { group: nGroup, module_id: sModuleId, target_path: sTarget || null });
    }
    if( path.posix.isAbsolute( sTarget ) || !sTarget || sTarget === "."
      || sTarget.split( "/" ).includes( ".." ) || sTarget !== aGroup.target_path ){
      fIssue( "file-split-destination-path",
        "specification split destination must be a normalized project-relative file path",
        { group: nGroup, module_id: sModuleId, target_path: aGroup.target_path || null });
      continue;
    }
    if( path.posix.extname( sTarget ).toLowerCase() !== ".md" ){
      fIssue( "file-split-destination-kind",
        "specification split destination must be a Markdown specification file",
        { group: nGroup, module_id: sModuleId, target_path: sTarget });
    }
    if( fbGenericSpecDestination( sTarget )){
      fIssue( "file-split-generic-destination",
        "specification split destination cannot be a generic catch-all or generated/hash-named file",
        { group: nGroup, module_id: sModuleId, target_path: sTarget });
    }
    const nExact = vaIndexedSpecPath.filter(( sPath ) => sPath === sTarget ).length;
    const nCase = vaIndexedSpecPath.filter(( sPath ) => sPath.toLowerCase() === sTarget.toLowerCase()).length;
    if( nExact !== 1 || nCase !== 1 ){
      fIssue( nCase > 1 || nExact > 1 ? "file-split-destination-ambiguous"
        : "file-split-destination-not-indexed",
      nCase > 1 || nExact > 1
        ? "specification split destination is ambiguous in the pre-split index"
        : "specification split destination is not an existing specification file in the pre-split index",
      { group: nGroup, module_id: sModuleId, target_path: sTarget });
    }
    const sDirectory = fsPosix( aDirectories.maDirectory.get( sModuleId ) || "" )
      .replace( /\/$/, "" );
    if( !sDirectory || !sTarget.startsWith( sDirectory + "/" )){
      fIssue( "file-split-destination-module",
        "specification split destination must be under the module root accepted from the map or derived from the first proposal",
        { group: nGroup, module_id: sModuleId, target_path: sTarget,
          receiving_directory: sDirectory || null });
    }
    if( sRoot ){
      const sFull = path.resolve( sRoot, sTarget );
      const sRelative = path.relative( sRoot, sFull );
      let bRegular = false;
      try { bRegular = fs.lstatSync( sFull ).isFile(); }
      catch( xIgnored ){ bRegular = false; }
      if( sRelative.startsWith( ".." ) || path.isAbsolute( sRelative ) || !bRegular ){
        fIssue( "file-split-destination-not-file",
          "specification split destination must already exist as a regular project file; the split never creates it",
          { group: nGroup, module_id: sModuleId, target_path: sTarget });
      }
    } else {
      fIssue( "file-split-project-root-missing",
        "cannot verify the pre-split destination file without the project root",
        { group: nGroup, module_id: sModuleId, target_path: sTarget });
    }
  }

  const maModuleByArtifact = new Map();
  maOwners.forEach(( vaOwner, sId ) => {
    if( vaOwner.length > 1 ){
      if( !fTaskHas( sId )){
        fIssue( "remediation-missing", "shared artifact " + sId
          + " needs a concrete ownership-split remediation task", { id: sId });
      }
    } else { maModuleByArtifact.set( sId, vaOwner[ 0 ].module_id ); }
  });
  vsKnownArtifacts.forEach(( sId ) => {
    if( maTest.get( sId )?.sTestKind === "integration" ){ return; }
    if( maOwners.has( sId ) ){ return; }
    const sKind = maSpec.has( sId ) ? "specification"
      : maRegion.has( sId ) ? "implementation" : "unit-test";
    if( !fTaskHas( sId )){
      fIssue( "remediation-missing", "unassigned " + sKind + " " + sId
        + " needs a concrete ownership remediation task", { id: sId, kind: sKind,
          path: maArtifactPath.get( sId ) || null });
    }
  });
  const maPlannedPath = new Map();
  vaTasks.filter(( aTask ) => aTask?.kind === "file-split")
    .forEach(( aTask ) => ( aTask.artifact_groups || []).forEach(( aGroup ) => {
      ( aGroup.artifact_ids || []).forEach(( sId ) => {
        maPlannedPath.set( sId, fsPosix( aGroup.target_path ));
      });
    }));
  maModule.forEach(( aModule ) => {
    const vsExpectedImpl = fss(( aModule.implementation_ids || []).map(( sId ) => (
      maPlannedPath.get( sId ) || maArtifactPath.get( sId )
    )).filter( Boolean ));
    const vsExpectedUnit = fss(( aModule.unit_test_ids || []).map(( sId ) => (
      maPlannedPath.get( sId ) || maArtifactPath.get( sId )
    )).filter( Boolean ));
    const vsReceivedImpl = fss(( aModule.implementation_files || []).map( fsPosix ));
    const vsReceivedUnit = fss(( aModule.unit_test_files || []).map( fsPosix ));
    if( fsSortedJson( vsExpectedImpl ) !== fsSortedJson( vsReceivedImpl ) ){
      fIssue( "artifact-path", aModule.id
        + ".implementation_files does not match implementation ids and split destinations",
      { module_id: aModule.id, expected: vsExpectedImpl, received: vsReceivedImpl });
    }
    if( fsSortedJson( vsExpectedUnit ) !== fsSortedJson( vsReceivedUnit ) ){
      fIssue( "artifact-path", aModule.id
        + ".unit_test_files does not match unit-test ids and split destinations",
      { module_id: aModule.id, expected: vsExpectedUnit, received: vsReceivedUnit });
    }
  });
  const maPathOwners = new Map();
  const fAddPath = ( sPath, sId ) => {
    if( !sPath ){ return; }
    const aOwners = maOwners.get( sId ) || [];
    aOwners.forEach(( aOwner ) => {
      const va = maPathOwners.get( fsPosix( sPath )) || [];
      va.push({ id: sId, module_id: aOwner.module_id });
      maPathOwners.set( fsPosix( sPath ), va );
    });
  };
  vaMarker.forEach(( aMarker ) => fAddPath( aMarker.sPath, aMarker.sId ));
  vaImplementation.forEach(( aRegion ) => fAddPath( aRegion.path,
    "#im-" + String( aRegion.implementation_id ).replace( /^#?im-/, "" )));
  maTest.forEach(( aCall, sId ) => fAddPath( aCall.sPath, sId ));
  maPathOwners.forEach(( vaArtifact, sPath ) => {
    const vsModule = fss( vaArtifact.map(( aArtifact ) => aArtifact.module_id ));
    if( vsModule.length <= 1 ){ return; }
    const bCovered = vaTasks.some(( aTask ) => aTask?.kind === "file-split"
      && fsPosix( aTask.source_path ) === sPath
      && vaArtifact.every(( aArtifact ) => aTask.artifact_ids?.includes( aArtifact.id )));
    if( !bCovered ){
      fIssue( "remediation-missing", "mixed file " + sPath
        + " needs a file-split remediation task covering every owned artifact",
      { path: sPath, artifact_ids: fss( vaArtifact.map(( aArtifact ) => aArtifact.id )) });
    }
  });
  const maRegionsForTest = new Map();
  vaImplementation.forEach(( aRegion ) => ( aRegion.test_unit_ids || []).forEach(( sId ) => {
    const sTag = fsTestIdentityTag( sId, "unit" ) || "#" + sId.replace( /^#/, "" );
    const va = maRegionsForTest.get( sTag ) || [];
    va.push( aRegion ); maRegionsForTest.set( sTag, va );
  }));
  maTest.forEach(( aCall, sId ) => {
    if( aCall.sTestKind !== "unit" ){ return; }
    const vaRegions = maRegionsForTest.get( sId ) || [];
    const vsModules = fss( vaRegions.map(( aRegion ) => {
      const sImplId = "#im-" + String( aRegion.implementation_id ).replace( /^#?im-/, "" );
      return maOwners.get( sImplId )?.[ 0 ]?.module_id;
    }));
    const vsProofOwners = fss(( aCall.vaStmtLinked || []).filter(( aStmt ) => aStmt.sType === "s")
      .map(( aStmt ) => maOwners.get( aStmt.sId )?.[ 0 ]?.module_id ));
    const bCrossModule = vsModules.length > 1 || vsProofOwners.length > 1
      || ( vsModules[ 0 ] && vsProofOwners.some(( sModule ) => sModule !== vsModules[ 0 ]));
    if( bCrossModule && !fTaskHas( sId, "unit-test-refactor" )
      && !aProposal.integration_test_ids.includes( sId )){
      fIssue( "remediation-missing", sId
        + " crosses module boundaries and needs a unit-test-refactoring or integration-classification task",
      { id: sId });
    }
  });

  const maEdges = new Map();
  maModule.forEach(( aModule, sId ) => {
    const vsDeps = aModule.dependencies || [];
    vsDeps.forEach(( sDep ) => {
      if( !maModule.has( sDep )){
        fIssue( "unknown-dependency-module", sId + " depends on unknown module " + sDep,
          { module_id: sId, dependency_id: sDep });
      } else if( maModule.get( sDep )?.parent_module_id
        && maModule.get( sDep ).parent_module_id !== sId
      ){
        fIssue( "private-module-visibility",
          sId + " cannot depend on private module " + sDep
            + "; only its direct parent " + maModule.get( sDep ).parent_module_id + " may depend on it",
        { module_id: sId, dependency_id: sDep,
          parent_module_id: maModule.get( sDep ).parent_module_id });
      }
    });
    maEdges.set( sId, new Set( vsDeps.filter(( sDep ) => maModule.has( sDep ))));
  });
  const vaCycles = faCycle( maEdges );
  const maRemoved = new Map();
  aProposal.cycle_resolution_plans.forEach(( aPlan, nPlan ) => {
    if( !aPlan || !Array.isArray( aPlan.cycle ) || aPlan.cycle.length < 3
      || aPlan.cycle[ 0 ] !== aPlan.cycle[ aPlan.cycle.length - 1 ]
      || !Array.isArray( aPlan.dependency_changes )
    ){
      fIssue( "cycle-plan-shape", "cycle_resolution_plans[" + nPlan
        + "] needs an ordered closed cycle path and dependency_changes" );
      return;
    }
    for( let n = 0; n < aPlan.cycle.length - 1; n++ ){
      if( !maEdges.get( aPlan.cycle[ n ])?.has( aPlan.cycle[ n + 1 ])){
        fIssue( "cycle-plan-path", "cycle plan names a path that is not present in the proposal",
          { cycle: aPlan.cycle });
        break;
      }
    }
    aPlan.dependency_changes.forEach(( aChange ) => {
      if( !aChange || aChange.action !== "remove" || typeof aChange.from !== "string"
        || typeof aChange.to !== "string" || !maEdges.get( aChange.from )?.has( aChange.to )
        || typeof aChange.reason !== "string" || !aChange.reason.trim()
      ){
        fIssue( "cycle-plan-change", "cycle plan changes must identify an existing edge to remove and explain why",
          { cycle: aPlan.cycle, change: aChange || null });
        return;
      }
      const vs = maRemoved.get( aChange.from ) || [];
      vs.push( aChange.to ); maRemoved.set( aChange.from, vs );
    });
  });
  if( vaCycles.length ){
    vaCycles.forEach(( vaCycle ) => {
      const bHasPlan = aProposal.cycle_resolution_plans.some(( aPlan ) => (
        aPlan?.cycle?.length === vaCycle.length
          && aPlan.cycle.every(( sId, n ) => sId === vaCycle[ n ])
      ));
      if( !bHasPlan ){
        fIssue( "cycle-plan-missing", "proposal dependency cycle " + vaCycle.join( " -> " )
          + " needs an ordered cycle path and concrete edge-removal plan", { cycle: vaCycle });
      }
    });
    const maAfterPlan = new Map( Array.from( maEdges.entries()).map(([ sId, vs ]) => [
      sId, new Set( Array.from( vs ).filter(( sDep ) => !( maRemoved.get( sId ) || []).includes( sDep )))
    ]));
    if( faCycle( maAfterPlan ).length ){
      fIssue( "cycle-plan-incomplete", "cycle-resolution plans do not remove enough edges to make the proposed graph acyclic",
        { remaining_cycles: faCycle( maAfterPlan ) });
    }
  }
  if( aProposal.scope?.kind === "module" ){
    const aPrior = ( aOptions.aModuleMap?.modules || aContext.current_modules || [])
      .filter(( aModule ) => aModule.id !== aProposal.scope.module_id);
    aPrior.forEach(( aModule ) => {
      const aReceived = maModule.get( aModule.id );
      const fOwnership = ( aValue ) => aValue ? ({
        id: aValue.id,
        specification_ids: aValue.specification_ids,
        implementation_ids: aValue.implementation_ids,
        implementation_files: aValue.implementation_files,
        unit_test_ids: aValue.unit_test_ids,
        unit_test_files: aValue.unit_test_files,
        dependencies: aValue.dependencies || []
      }) : null;
      if( !aReceived || fsSortedJson( fOwnership( aReceived ) )
        !== fsSortedJson( fOwnership( aModule ) )
        || ( aModule.name && aReceived.name !== aModule.name )){
        fIssue( "scope-changed-unaffected-module", "scoped proposal must preserve module "
          + aModule.id + " identity, ownership, files, dependencies, and any saved name",
        { module_id: aModule.id });
      }
    });
  }
  const vaIncomplete = vaIssue.filter(( aIssue ) => [ "remediation-missing",
    "remediation-task-shape", "file-split-task-shape", "duplicate-remediation-task",
    "cycle-plan-shape", "cycle-plan-path", "cycle-plan-change", "cycle-plan-missing",
    "cycle-plan-incomplete" ].includes( aIssue.code ));
  const vaFatalFinal = vaIssue.filter(( aIssue ) => [ "unknown-dependency-module",
    "scope-changed-unaffected-module", "file-split-group-shape", "file-split-target",
    "file-split-owner", "file-split-task-artifacts", "artifact-path",
    "unknown-artifact", "file-split-destination-reason", "file-split-destination-path",
    "file-split-plan-shape", "file-split-statement-destinations",
    "file-split-destination-kind", "file-split-generic-destination",
    "file-split-destination-ambiguous", "file-split-destination-not-indexed",
    "file-split-destination-module",
    "file-split-destination-not-file", "file-split-project-root-missing" ].includes( aIssue.code ));
  if( vaFatalFinal.length ){ return fInvalid(); }
  const aNormalized = structuredClone( aProposal );
  aNormalized.modules.forEach(( aModule ) => {
    const sDirectory = aDirectories.maDirectory.get( aModule.id );
    if( sDirectory ){ aModule.directory = sDirectory; }
  });
  const aRecommendationId = "mod-" + fsHash({
    project_fingerprint: sProjectFingerprint, proposal: faCanonical( aNormalized )
  }).slice( 0, 16 );
  const aRecommendation = {
    id: aRecommendationId,
    kind: "model-proposal",
    affected_paths: fss([
      ...vaMarker.map(( aMarker ) => aMarker.sPath ),
      ...vaImplementation.map(( aRegion ) => aRegion.path ),
      ...vaCall.map(( aCall ) => aCall.sPath )
    ]),
    scope: { kind: "model-proposal:" + aRecommendationId,
      affected_paths: [] },
    evidence_fingerprint: fsHash({ project_fingerprint: sProjectFingerprint,
      proposal: faCanonical( aNormalized ) }),
    project_fingerprint: sProjectFingerprint,
    proposal: aNormalized,
    proposal_completeness: vaIncomplete.length ? "incomplete" : "complete",
    validation_issues: vaIssue
  };
  aRecommendation.scope.affected_paths = aRecommendation.affected_paths;
  return { bValid: true, bComplete: vaIncomplete.length === 0, vaIssue,
    aContext, aRecommendation };
};

module.exports = { faProposalValidation, faCycle, fbGenericSpecDestination };
