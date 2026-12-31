"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain, faOptions } = require( "../scripts/propose-modules.js" );
const { faPromptContext } = require( "../scripts/modularization-proposal-context.js" );

const sTmp = path.join( __dirname, "../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

// @proves s-kt4e0l
// @proves s-8orqhq
/* {#ut-pctx01} */ test( "prompt context contains only compact metadata and current modules", () => {
  const aContext = {
    schema_version: 2,
    project_fingerprint: "project",
    ownership_fingerprint: "ownership",
    scope: { kind: "module", module_id: "module-1111111111111111" },
    counts: { specifications: 1 },
    module_parent_directories: [ "modules", "plugins" ],
    current_modules: [{ id: "module-1111111111111111", name: "One Module" }],
    specifications: [{ id: "s-extra" }],
    dependencies: [{ path: "src/a.js" }],
    open_remediation: [{ id: "split" }]
  };
  const aPromptContext = faPromptContext( aContext );
  assert.deepStrictEqual( Object.keys( aPromptContext ), [
    "schema_version", "project_fingerprint", "ownership_fingerprint",
    "scope", "counts", "current_modules", "module_parent_directories"
  ]);
  assert.deepStrictEqual( aPromptContext.current_modules, aContext.current_modules );
  assert.deepStrictEqual( aPromptContext.scope, aContext.scope );
});

// @proves s-bf118e
// @proves s-kt4e0l
// @proves s-mbjt9c
// @proves s-a7d2e5
// @proves s-40e981
// @proves s-v96rar
// @proves s-b33d9c
// @proves s-g3k6wp
// @proves s-8b01e5
// @proves s-8cbad8
/* {#ut-u6ekul} */ test( "propose-modules prompt uses its own semantic proposal command without activating a map", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-propose-command-" ));
  const aModel = {
    aRootRefs: { vaList: [] },
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaMarker: [], vaCallTest: [], vaCode: [], vaSpecParsed: [], vaTestParsed: [],
    aFiles: { aConfig: { dirs_module_parent: [ "packages", "plugins" ] } }
  };
  let sOut = "", sErr = "";
  try {
    const nExit = fzMain([ "--prompt" ], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        faContextModel: () => ({ aModel, sProblem: null })
      });
    assert.strictEqual( nExit, 0, sErr );
    const aOutput = JSON.parse( sOut );
    assert.strictEqual( aOutput.proposal_schema_version, 3 );
    assert.match( aOutput.prompt, /Propose a semantic module map/ );
    assert.match( aOutput.prompt, /concord get <tag>/ );
    assert.match( aOutput.prompt, /concord find/ );
    assert.match( aOutput.prompt, /concord query/ );
    assert.deepStrictEqual( Object.keys( aOutput ), [
      "prompt", "accepted_module_map_stale", "proposal_schema_version", "context"
    ]);
    assert.deepStrictEqual( Object.keys( aOutput.context ), [
      "schema_version", "project_fingerprint", "ownership_fingerprint",
      "scope", "counts", "current_modules", "module_parent_directories"
    ]);
    assert.deepStrictEqual( aOutput.context.module_parent_directories,
      [ "packages", "plugins" ] );
    assert.match( aOutput.prompt, /Configured module parents: \["packages","plugins"\]/u );
    assert.match( aOutput.prompt, /choose exactly one `parent_directory`/u );
    assert.deepStrictEqual( aOutput.context.counts, {
      specifications: 0, implementation_groups: 0, unit_tests: 0,
      integration_tests: 0, unclassified_tests: 0,
      resolved_dependencies: 0, unexamined_dependencies: 0,
      child_projects: 0, project_dependencies: 0
    });
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/proposals" )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-kt4e0l
/* {#ut-h4p9w2} */ test( "prompt JSON ends at current modules and omits expanded inventories", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-propose-remediation-" ));
  const aModel = {
    aRootRefs: { vaList: [] },
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaMarker: [], vaCallTest: [], vaCode: [], vaSpecParsed: [], vaTestParsed: []
  };
  const vaPending = [{ id: "split-module-file", kind: "file-split" }];
  fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), JSON.stringify({
    schema_version: 2,
    modules: [],
    retired_modules: [],
    reviewed_external_dependencies: [],
    pending_remediation: vaPending
  }));
  let sOut = "", sErr = "";
  try {
    const nExit = fzMain([ "--prompt" ], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        faContextModel: () => ({ aModel, sProblem: null })
      });
    assert.strictEqual( nExit, 0, sErr );
    const aOutput = JSON.parse( sOut );
    assert.deepStrictEqual( Object.keys( aOutput.context ).at( -1 ),
      "module_parent_directories" );
    assert.deepStrictEqual( aOutput.context.current_modules, [] );
    for( const sKey of [ "open_remediation", "scoped_module",
      "scoped_module_dependents", "specifications", "implementation_groups",
      "tests", "dependencies", "unexamined_dependencies" ] ){
      assert.strictEqual( Object.hasOwn( aOutput.context, sKey ), false, sKey );
    }
    assert.strictEqual( Object.keys( aOutput ).at( -1 ), "context" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-065855
// @proves s-631ee6
// @proves s-8c3f22
// @proves s-bazdbr
// @proves s-kt9f4v
/* {#ut-a7c4qz} */ test( "option parsing keeps proposal selection and stage behavior stable", () => {
  expect( faOptions([ "--stage", "mod-2222222222222222",
    "module-1111111111111111", "concord", "--note", "gate passed" ])).toBeNull();
  assert.deepStrictEqual( faOptions([ "--select", "mod-2222222222222222",
    "--module", "module-1111111111111111", "--module", "module-3333333333333333" ]), {
    sMode: "select", sId: "mod-2222222222222222", bAll: false,
    vsModule: [ "module-1111111111111111", "module-3333333333333333" ]
  });
  assert.deepStrictEqual( faOptions([ "--select", "mod-2222222222222222", "--all" ]), {
    sMode: "select", sId: "mod-2222222222222222", bAll: true, vsModule: []
  });
});

/* {#ut-518f52} */ test( "next retains proposal-review behavior when no module worklist exists", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-propose-next-fallback-" ));
  const aModel = {
    aRootRefs: { vaList: [] },
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaMarker: [], vaCallTest: [], vaCode: [], vaSpecParsed: [], vaTestParsed: []
  };
  let sOut = "", sErr = "";
  try {
    const nExit = fzMain([ "--next" ], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
        faContextModel: () => ({ aModel, sProblem: null }),
        faState: () => ({ vaOpen: [], maRecord: new Map(), sProblem: null })
      });
    assert.strictEqual( nExit, 0, sErr );
    const aOutput = JSON.parse( sOut );
    assert.strictEqual( aOutput.remaining_count, 0 );
    assert.strictEqual( aOutput.candidate, null );
    assert.match( aOutput.instructions, /no current model proposals/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }

  const sReviewRoot = fs.mkdtempSync( path.join( sTmp, "concord-propose-review-next-" ));
  const aCandidate = {
    id: "mod-2222222222222222", kind: "model-proposal",
    proposal: { modules: [] }, reasons: [ "separate by responsibility" ],
    unexamined_dependencies: [{ path: "src/a.js", reason: "dynamic" }],
    cycle_resolution_plans: [{ cycle: [ "module-a", "module-b" ] }],
    remediation_tasks: [{ id: "split", description: "split mixed file" }]
  };
  let sReviewOut = "", sReviewErr = "";
  try {
    const nReviewExit = fzMain([ "--next" ], sReviewRoot,
      ( s ) => { sReviewOut += s; }, ( s ) => { sReviewErr += s; }, {
        faContextModel: () => ({ aModel, sProblem: null }),
        faState: () => ({ vaOpen: [ aCandidate ], maRecord: new Map(), sProblem: null })
      });
    assert.strictEqual( nReviewExit, 0, sReviewErr );
    const aReview = JSON.parse( sReviewOut );
    assert.match( aReview.instructions, /Concord does not invoke a model/ );
    assert.match( aReview.instructions, /Send the generated prompt and context to your model/ );
    assert.match( aReview.instructions, /Present the full proposal, reasons, unresolved dependencies, cycle plans, and remediation tasks to the human/ );
    assert.match( aReview.instructions, /wait for the human's choice before editing project files/ );
    assert.deepStrictEqual( aReview.candidate, aCandidate );
    assert.strictEqual( fs.existsSync( path.join( sReviewRoot, ".concord/module-map.json" )), false );
  }
  finally { fs.rmSync( sReviewRoot, { recursive: true, force: true }); }
});

// @proves s-3jgvyu
/* {#ut-e0gtbp} */ test( "selection refuses an invalid module structure before creating a worklist", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-propose-invalid-structure-" ));
  let sOut = "", sErr = "";
  try {
    fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), JSON.stringify({
      schema_version: 2,
      modules: [{ id: "module-1111111111111111", name: "Bad Root",
        purpose: "invalid test map", directory: "../outside", dependencies: [] }],
      retired_modules: []
    }));
    const nExit = fzMain([
      "--select", "mod-2222222222222222", "--all"
    ], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faContextModel: () => ({ aModel: {}, sProblem: null })
    });
    assert.strictEqual( nExit, 2 );
    assert.strictEqual( sOut, "" );
    assert.match( sErr, /module structure must validate before selecting a worklist/ );
    assert.match( sErr, /needs a project-relative root directory/ );
    assert.strictEqual( fs.existsSync( path.join(
      sRoot, ".concord/modularization-worklists/mod-2222222222222222.json"
    )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
