"use strict";

const { fsHash, fss, faRootsBySpec, fsTestIdentityTag } =
  require( "../../concord-core/scripts/modularization-common.js" );
const { faImplementationRegions } = require( "../../concord-core/scripts/modularization-regions.js" );
const { faDependenciesByFile } = require( "../../concord-core/scripts/modularization-dependencies.js" );

const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );

// @implements s-p8bdvu
// @implements s-75i09t
// @implements s-c6536b
// @implements s-bak9pr
// @implements s-v2k9fj
// @implements s-c2a1d4
// @implements s-c29903
// @implements s-cb2e28
// @implements s-57e597
// @implements s-33563b
// @implements s-mbjt9c
// @implements s-0ac975
// @implements s-b222c7
// @implements s-gc0k3u
// @implements s-0b19fe
// @implements s-346df6
// @implements s-37102a
// @implements s-b33d9c
// @implements s-9eb8e4
// @implements s-6g7x57
// @implements s-6g7x58
// @implements s-6g7x59
// @implements s-6g7x5a
// @implements s-6g7x5f
// @implements s-6g7x5g
// @implements s-6g7x5o
// @implements s-6g7x5r
// @implements s-6g7x5t
// @implements s-6g7x5z
// @implements s-8cbad8
// @implements s-316756
// #im-e65c115d

// @tested-by #ut-p7x2k9
// @tested-by #ut-pcx8r2
// @tested-by #ut-gpr013
const faProposalContext = ( aModel, aOptions = {}) => {
  const maRoots = faRootsBySpec( aModel );
  const vaMarker = ( aModel.vaMarker || []).filter(( aMarker ) => (
    aMarker.sType === "s" && !aMarker.bMalformed && !aMarker.bPlaceholder
      && typeof aMarker.sId === "string"
  )).slice().sort(( aA, aB ) => aA.sId.localeCompare( aB.sId ));
  const vaImplementation = faImplementationRegions( aModel ).map(( aRegion ) => ({
    id: aRegion.implementation_id,
    path: fsPosix( aRegion.path ),
    lines: [ aRegion.start_line, aRegion.end_line - 1 ],
    specification_ids: aRegion.specification_ids,
    unit_test_ids: aRegion.test_unit_ids,
    integration_test_ids: aRegion.integration_test_unit_ids
  })).sort(( aA, aB ) => aA.id.localeCompare( aB.id ));
  const vaTest = ( aModel.vaCallTest || []).map(( aCall ) => {
    const sKind = aCall.sTestKind || "unclassified";
    return {
      id: fsTestIdentityTag( aCall.sUnitId, sKind )
        || ( aCall.sUnitId ? "#" + aCall.sUnitId.replace( /^#/, "" ) : null ),
      kind: sKind,
      path: fsPosix( aCall.sPath ),
      lines: [ aCall.nFirstLine, aCall.nLastLine ],
      name: aCall.sName,
      proves: fss(( aCall.vaStmtLinked || [])
        .filter(( aStmt ) => aStmt.sType === "s" && aStmt.sId )
        .map(( aStmt ) => aStmt.sId ))
    };
  }).filter(( aCall ) => aCall.id !== null)
    .sort(( aA, aB ) => aA.id.localeCompare( aB.id ));
  const aDependencies = faDependenciesByFile( aModel );
  const vaChildProject = ( aModel.aFiles?.aConfig?.child_projects || [])
    .map(( aChild ) => ({ project_id: aChild.project_id,
      module_id: aChild.module_id || null, path: fsPosix( aChild.path ),
      kind: aChild.kind, required: aChild.required
    })).sort(( aA, aB ) => aA.project_id.localeCompare( aB.project_id )
      || aA.path.localeCompare( aB.path ));
  const vaProjectDependency = aDependencies.vaProjectDependency || [];
  const vaFiles = [
    ...( aModel.vaSpecParsed || []).map(( aFile ) => ({
      path: fsPosix( aFile.sPath ), kind: "spec", text: aFile.sText || ""
    })),
    ...( aModel.vaCode || []).map(( aFile ) => ({
      path: fsPosix( aFile.sPath ), kind: "code", text: aFile.sText || ""
    })),
    ...( aModel.vaTestParsed || []).map(( aFile ) => ({
      path: fsPosix( aFile.sPath ), kind: "test", text: aFile.sText || ""
    }))
  ].sort(( aA, aB ) => aA.kind.localeCompare( aB.kind )
    || aA.path.localeCompare( aB.path ));
  const aOwnership = {
    specifications: vaMarker.map(( aMarker ) => ({
      id: aMarker.sId, path: fsPosix( aMarker.sPath ),
      roots: maRoots.get( aMarker.sId ) || []
    })),
    implementation_groups: vaImplementation,
    test_units: vaTest,
    dependencies: aDependencies.vaDependency,
    project_dependencies: vaProjectDependency,
    child_projects: vaChildProject,
    unexamined_dependencies: aDependencies.vaUnexamined
  };
  const sOwnershipFingerprint = fsHash( aOwnership );
  const sProjectFingerprint = fsHash({
    ownership_fingerprint: sOwnershipFingerprint,
    files: vaFiles.map(( aFile ) => ({
      path: aFile.path, kind: aFile.kind, text: aFile.text
    }))
  });
  const aCurrentModules = aOptions.aModuleMap?.modules || [];
  const aScopedModule = aOptions.sModule
    ? aCurrentModules.find(( aModule ) => aModule.id === aOptions.sModule ) || null
    : null;
  const vsDependents = aScopedModule ? aCurrentModules.filter(( aModule ) => (
    ( aModule.dependencies || []).includes( aScopedModule.id )
  )).map(( aModule ) => aModule.id).sort() : [];
  const aContext = {
    schema_version: 2,
    project_fingerprint: sProjectFingerprint,
    ownership_fingerprint: sOwnershipFingerprint,
    scope: aOptions.sModule ? { kind: "module", module_id: aOptions.sModule } : null,
    counts: {
      specifications: vaMarker.length,
      implementation_groups: vaImplementation.length,
      unit_tests: vaTest.filter(( aTest ) => aTest.kind === "unit" ).length,
      integration_tests: vaTest.filter(( aTest ) => aTest.kind === "integration" ).length,
      unclassified_tests: vaTest.filter(( aTest ) => aTest.kind === "unclassified" ).length,
      resolved_dependencies: aDependencies.vaDependency.length,
      unexamined_dependencies: aDependencies.vaUnexamined.length,
      child_projects: aModel.aFiles?.aConfig?.child_projects?.length || 0,
      project_dependencies: vaProjectDependency.length
    },
    current_modules: aCurrentModules,
    module_parent_directories: aModel.aFiles?.aConfig?.dirs_module_parent
      || [ "modules" ],
    child_projects: vaChildProject,
    reviewed_external_dependencies: aOptions.aModuleMap?.reviewed_external_dependencies || [],
    open_remediation: Array.isArray( aOptions.aModuleMap?.pending_remediation )
      ? aOptions.aModuleMap.pending_remediation : [],
    scoped_module: aScopedModule,
    scoped_module_dependents: vsDependents,
    specifications: vaMarker.map(( aMarker ) => ({
      id: aMarker.sId,
      path: fsPosix( aMarker.sPath ),
      roots: maRoots.get( aMarker.sId ) || [],
      heading: aMarker.sHeading || null
    })),
    implementation_groups: vaImplementation,
    tests: vaTest,
    dependencies: aDependencies.vaDependency.map(( aEdge ) => ({
      path: aEdge.path, target_path: aEdge.target_path,
      line: aEdge.line, specifier: aEdge.specifier, kind: aEdge.kind
    })),
    project_dependencies: vaProjectDependency.map(( aEdge ) => ({
      path: aEdge.path, target_path: aEdge.target_path,
      project_id: aEdge.project_id, target_module_id: aEdge.target_module_id,
      line: aEdge.line, specifier: aEdge.specifier, kind: aEdge.kind
    })),
    unexamined_dependencies: aDependencies.vaUnexamined.map(( aEdge ) => ({
      path: aEdge.path, line: aEdge.nLine ?? null,
      specifier: aEdge.sSpecifier || null,
      kind: aEdge.sKind || null, reason: aEdge.sReason
    }))
  };
  const sPrompt = [
    "Propose a semantic module map for this Concord project. You have no permission to edit files.",
    "The supplied `current_modules` list is the only artifact inventory in this prompt. Retrieve any other statement text, code or test snippets, locations, relationships, or source-dependency evidence that you need with existing Concord commands; do not expect duplicate inventories in this output.",
    "Use `concord get <tag> [<tag> ...]` in batches of at most 30 tags for artifact content, `concord find` for locations, and `concord query` for supported relationship lookups. Use `concord validate-modules` when an accepted map exists, `concord tree` for its current proposal/remediation view, and `concord propose-modules --preview <proposal.json>` to have Concord check the proposed ownership, dependency, and unexamined-dependency evidence.",
    "Propose a target partition and identify every step needed to realize it. Do not reject an idea just because current ownership, file contents, or test relationships are not yet valid; describe the concrete remediation tasks instead. A proposal is not a module-validity report.",
    "Assign each specification, implementation id, and unit-test id to the intended owner module. List integration tests separately and assign none to a module. Identify duplicate assignments, cross-module unit-test relationships, and files that need splitting as remediation tasks with artifact ids and intended results.",
    "Treat dependencies as directed edges between modules, never as evidence that two modules are one module. Preserve unresolved dependencies in `unexamined_dependencies`; do not infer that they are absent. Prefer a DAG. If retaining a cycle, include the ordered cycle path and concrete dependency changes that break it.",
    "The `child_projects` context contains separately owned child project roots. Do not assign, move, rename, split, or include child-owned artifacts in this parent proposal. For each proposed parent module, add exactly one `repository_boundary_recommendations` record: `directory` for modules that remain here, `git-subproject-candidate` only when you give a concrete rationale and list affected dependency paths, or `git-subproject` only for a module already registered with matching `module_id`, `project_id`, and `path` in `child_projects`. Preserve the existing id, semantic name, and boundary of every already delegated module. A candidate is advisory; applying a module proposal never creates a repository or converts a module.",
    "Treat each Git subproject as independently correct from its own repository, specifications, tests, configuration, and declared external dependencies. Never make a proposed child depend on a consuming project's internal files, specs, or tests. Consumer-specific integration checks belong to the consumer project and do not block the child's own validation while its own contract remains satisfied. A public-contract change may require separate consumer adaptation and integration checks; the child determines whether it satisfies its new contract without discovering or inspecting its consumers.",
    "Represent every static dependency into a child using the child `project_id` and child-local `module_id` from `project_dependencies`. Preserve unresolved or dynamic child dependencies as unexamined evidence.",
    "A dependency may be listed in `reviewed_external_dependencies` only when code review establishes that it is an intentional runtime extension outside the project module graph. Copy its exact path, line, kind, specifier, and reason from `unexamined_dependencies`, and give a concrete rationale. Do not use this field to hide a possibly project-local dependency; leave uncertain evidence unexamined.",
    "Reuse a current module id and name when the same semantic module continues. For a genuinely new module choose a unique random `module-` plus 16 lowercase hex id; do not derive it from specifications or files. Give every module a one-to-four-word name and a concise purpose.",
    "Do not include a directory field or invent a module path. For every new top-level module, choose exactly one `parent_directory` from `module_parent_directories` in the context. A private nested module instead names exactly one `parent_module_id` and must not set `parent_directory`; Concord derives its root under that parent's `modules/` directory from its semantic name. A nested module is visible only to its direct parent. Existing saved roots and parent relationships stay unchanged. Concord adds a numeric suffix to resolve name collisions within a selected parent.",
    "Configured module parents: " + JSON.stringify(
      aModel.aFiles?.aConfig?.dirs_module_parent || [ "modules" ]
    ),
    "Use these principles as the module-boundary criteria; optimize for reduced change impact and expected lifetime safe-change cost, not for the largest possible number of modules.",
    "Minimize change impact: “The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.”",
    "Define a module: “A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.”",
    "Choose module size: “The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.”",
    ...( aOptions.bAcceptedMapStale ? [ "The previous accepted module map is stale; its ids and names are continuity hints only. Base ownership on the current inventory, and do not describe the stale map as current." ] : [] ),
    "Preserve every saved module name. A new module's name is supplied in its proposal record and becomes part of its stable accepted module identity.",
    ...( aScopedModule ? [
      `This is a module-scoped refinement of ${aScopedModule.id}, which is listed in current_modules. Preserve every other module's id, artifact ownership, files, and dependencies exactly. Preserve any saved name; give an initial name only to an unscoped module whose name is currently null. Retrieve this module's dependencies, dependents, unresolved dependency evidence, and cross-module tests through the available Concord commands. Return a complete project map, not only the refined module.`
    ] : []),
    "For each file split or tagged artifact relocation, create a `remediation_tasks` entry with `kind: file-split`, `source_path`, complete `artifact_groups`, and a human-readable `description`. Each group has `module_id` (or null for integration tests), every affected `artifact_id`, a concrete `target_path`, and `application` equal to `mechanical` or `manual`. For a specification group, choose a regular Markdown specification file that already exists in the Concord index and is under the receiving module root: use the accepted stored root for an existing module, or Concord's derived semantic-name root for a first module map. For a first map, an existing indexed destination within that derived root authorizes that root even though the destination already occupies it; do not add a collision suffix for that reason. Give a non-empty `destination_reason` explaining why the existing file fits the statements. Never propose creating a specification file or directory, and never use a generic catch-all or generated/hash-named target. If the receiving module has no appropriate pre-existing indexed specification file, mark the proposal incomplete and say a separate destination decision is needed; do not invent a path. No split task or destination is needed when no specification file mixes statements assigned to different modules. The accepted proposal applies all groups through one atomic `concord move` batch only after every destination has passed preflight. Use manual for work beyond relocating the tagged payload, such as code extraction, import repair, or semantic test changes.",
    "Return only JSON matching proposal schema version 3: `schema_version`, `project_fingerprint`, `scope`, `modules`, `repository_boundary_recommendations`, `project_dependencies`, `integration_test_ids`, `unclassified_test_ids`, `unexamined_dependencies`, `reviewed_external_dependencies`, `remediation_tasks`, and `cycle_resolution_plans`. Copy `project_dependencies` exactly from the supplied evidence. Each repository boundary record has `module_id`, `kind`, `reason`, and `affected_dependencies`; a `git-subproject-candidate` needs a non-empty reason and concrete dependency paths, while an existing `git-subproject` also copies its exact `project_id` and `path` from `child_projects`. A reviewed external dependency has `path`, `line`, `kind`, `specifier`, `reason`, and `rationale`; unreviewed evidence remains in `unexamined_dependencies`. A module has `id`, `name`, `purpose`, exactly one of `parent_directory` (top-level) or `parent_module_id` (private nested), `specification_ids`, `implementation_ids`, `implementation_files`, `unit_test_ids`, `unit_test_files`, and `dependencies`; do not include a derived child `directory`. Each remediation task has a unique `id`, `kind`, concrete `artifact_ids`, a non-empty `description`, and `intended_result`; file-split tasks also have `source_path` and complete `artifact_groups`, and each specification artifact group has `destination_reason`. A cycle plan has `cycle` as an ordered closed path and `dependency_changes` that remove enough edges to break all reported cycles. Include every current integration and unclassified test id. Do not invent dependencies; report evidence and conflicts explicitly."
  ].join( "\n\n" );
  if( aOptions.sModule && !aScopedModule ){
    aContext.scope_problem = "unknown current module " + aOptions.sModule;
  }
  return { aContext, sPrompt, sProjectFingerprint };
};

// @implements s-kt4e0l
// @implements s-8orqhq
// @tested-by #ut-pctx01
// #im-0ad96210
const faPromptContext = ( aContext ) => ({
  schema_version: aContext.schema_version,
  project_fingerprint: aContext.project_fingerprint,
  ownership_fingerprint: aContext.ownership_fingerprint,
  scope: aContext.scope,
  counts: aContext.counts,
  current_modules: aContext.current_modules,
  module_parent_directories: aContext.module_parent_directories || [ "modules" ]
});

module.exports = { faProposalContext, faPromptContext };
