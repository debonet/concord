"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzApply, faProposalMoveArgs } = require( "../scripts/module-proposal-apply.js" );
const { faProposalContext } = require( "../scripts/modularization-proposal-context.js" );

// @proves s-l5qcmt
/* {#ut-mdir09} */ test( "proposal apply refuses an unsafe derived root before moving or writing the map", () => {
  let sErr = "", bMoveCalled = false, bWriteMapCalled = false;
  const aCandidate = { id: "mod-proposal", kind: "model-proposal",
    evidence_fingerprint: "fingerprint", proposal: { modules: [
      { id: "module-aaaaaaaaaaaaaaaa", name: "../escape", parent_directory: "modules",
        directory: "modules/escape" }
    ], remediation_tasks: [] } };
  const nExit = fzApply({
    aOptions: { sMode: "apply", sId: aCandidate.id },
    vaRecommendation: [ aCandidate ],
    aState: { maRecord: new Map([[ aCandidate.id, {
      disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
      intent_id: "m-aaaaaa"
    } ]]) },
    aContext: { aModel: {} }, sDirRoot: process.cwd(), aPreviousMap: null,
    fWrite: () => {}, fWriteErr: ( s ) => { sErr += s; }, fzReport: () => {},
    aDeps: { fzMove: () => { bMoveCalled = true; return 0; },
      fzWriteModuleMap: () => { bWriteMapCalled = true; } }
  });
  assert.strictEqual( nExit, 2 );
  assert.match( sErr, /module-root preflight refused/ );
  assert.strictEqual( bMoveCalled, false );
  assert.strictEqual( bWriteMapCalled, false );
});

const sTmp = path.join( __dirname, "../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

const fModelWithTwoSpecs = ( sRoot ) => {
  const sText = "# Mixed\n\nStatement ids: complete\n\n## Alpha\n\n"
    + "* {#s-aaaaaa <m-aaa111} Alpha.\n\n## Beta\n\n"
    + "* {#s-bbbbbb <m-bbb222} Beta.\n";
  const vsLine = sText.split( "\n" );
  const vaBlock = [
    { nBlock: 0, sKind: "heading", sText: vsLine[ 0 ], vnLine: [ 0 ] },
    { nBlock: 1, sKind: "paragraph", sText: vsLine[ 2 ], vnLine: [ 2 ] },
    { nBlock: 2, sKind: "heading", sText: vsLine[ 4 ], vnLine: [ 4 ] },
    { nBlock: 3, sKind: "bullet", sText: vsLine[ 6 ], vnLine: [ 6 ] },
    { nBlock: 4, sKind: "heading", sText: vsLine[ 8 ], vnLine: [ 8 ] },
    { nBlock: 5, sKind: "bullet", sText: vsLine[ 10 ], vnLine: [ 10 ] }
  ];
  const vaMarker = [
    { sType: "s", sId: "s-aaaaaa", sPath: "spec/mixed.md", nLine: 7,
      nBlock: 3, bMalformed: false, bPlaceholder: false },
    { sType: "s", sId: "s-bbbbbb", sPath: "spec/mixed.md", nLine: 11,
      nBlock: 5, bMalformed: false, bPlaceholder: false }
  ];
  const aFile = { sPath: "spec/mixed.md", sText, vaBlock, vaMarker };
  fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "spec/mixed.md" ), sText );
  const sAlpha = "# Alpha contracts\n\nStatement ids: complete\n\n* {#s-ccccc1 <m-aaa111} Existing alpha.\n";
  const sBeta = "# Beta contracts\n\nStatement ids: complete\n\n* {#s-ccccc2 <m-bbb222} Existing beta.\n";
  const sModuleA = "modules/alpha/spec/alpha.md";
  const sModuleB = "modules/beta/spec/beta.md";
  [ [ sModuleA, sAlpha ], [ sModuleB, sBeta ] ].forEach(([ sPath, sContents ]) => {
    fs.mkdirSync( path.dirname( path.join( sRoot, sPath )), { recursive: true });
    fs.writeFileSync( path.join( sRoot, sPath ), sContents );
  });
  return { vaMarker, vaSpecParsed: [ aFile,
    { sPath: sModuleA, sText: sAlpha, vaMarker: [] },
    { sPath: sModuleB, sText: sBeta, vaMarker: [] }
  ], vaCode: [], vaCallTest: [],
    aLines: { vaImplements: [], vaTestedBy: [] } };
};

// @proves s-q6n7w2
// @proves s-v4h8c1
// @proves s-k3f9x2
// @proves s-a7d2e5
/* {#ut-qm42w8} */ test( "proposal move plan combines all relocated identities by destination", () => {
  const aModel = { vaMarker: [{ sId: "s-alpha", sPath: "spec/mixed.md" },
    { sId: "s-beta", sPath: "spec/mixed.md" },
    { sId: "s-same1", sPath: "spec/mixed.md" }],
  aLines: { vaImplements: [{ sReason: null, sImplementationId: "12345678",
    sPath: "src/mixed.js" }] },
  vaCallTest: [{ sUnitId: "ut-test01", sPath: "test/mixed.test.js" }] };
  const aPlan = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [
      { artifact_ids: [ "s-alpha" ], target_path: "spec/alpha.md" },
      { artifact_ids: [ "s-beta" ], target_path: "spec/alpha.md" },
      { artifact_ids: [ "#im-12345678" ], target_path: "src/impl.js" },
      { artifact_ids: [ "#ut-test01" ], target_path: "test/test01.test.js" },
      { artifact_ids: [ "s-same1" ], target_path: "spec/mixed.md" }
    ]
  }] });
  assert.strictEqual( aPlan.sProblem, null );
  assert.deepStrictEqual( aPlan.vaMove, [
    { destination: "spec/alpha.md", tags: [ "#s-alpha", "#s-beta" ] },
    { destination: "src/impl.js", tags: [ "#im-12345678" ] },
    { destination: "test/test01.test.js", tags: [ "#ut-test01" ] }
  ]);
  assert.deepStrictEqual( aPlan.vaArg, [ "#s-alpha", "#s-beta", "spec/alpha.md",
    "#im-12345678", "src/impl.js", "#ut-test01", "test/test01.test.js" ] );
  const aManual = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [{ application: "manual",
      artifact_ids: [ "#im-12345678" ], target_path: "src/impl.js" }]
  }] });
  assert.deepStrictEqual( aManual.vaMove, [] );
  assert.deepStrictEqual( aManual.vaArg, [] );
  const aUnresolved = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [{
      artifact_ids: [ "s-not-indexed" ], target_path: "spec/missing.md"
    }]
  }] });
  assert.match( aUnresolved.sProblem, /cannot resolve source location/ );
  assert.deepStrictEqual( aUnresolved.vaMove, [] );
  assert.deepStrictEqual( aUnresolved.vaArg, [] );
  const aDuplicate = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [
      { artifact_ids: [ "s-alpha" ], target_path: "spec/alpha.md" },
      { artifact_ids: [ "s-alpha" ], target_path: "spec/beta.md" }
    ]
  }] });
  assert.match( aDuplicate.sProblem, /multiple move destinations/ );
  const aRepeated = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [
      { artifact_ids: [ "s-alpha" ], target_path: "spec/alpha.md" },
      { artifact_ids: [ "s-alpha" ], target_path: "spec/alpha.md" }
    ]
  }] });
  assert.match( aRepeated.sProblem, /is repeated in the proposal move plan/ );
  assert.deepStrictEqual( aRepeated.vaArg, [] );

  const aNoDestination = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [{ artifact_ids: [ "s-alpha" ], target_path: "  " }]
  }] });
  assert.match( aNoDestination.sProblem, /no destination path/ );
  assert.deepStrictEqual( aNoDestination.vaMove, [] );

  const aInvalidIdentity = faProposalMoveArgs( aModel, { remediation_tasks: [{
    kind: "file-split", artifact_groups: [{ artifact_ids: [ null ], target_path: "spec/new.md" }]
  }] });
  assert.match( aInvalidIdentity.sProblem, /invalid artifact identity/ );
  assert.deepStrictEqual( aInvalidIdentity.vaArg, [] );
});

// @proves s-yvyzbz
// @proves s-a252ec
// @proves s-453d53
/* {#ut-k8r3mw} */ test( "modularize apply requires a recorded human decision and stores a pure map", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-" ));
  try {
    const aOptions = { sMode: "apply", sId: "mod-0123456789abcdef" };
    const aCandidate = { id: aOptions.sId, kind: "model-proposal",
      evidence_fingerprint: "f".repeat( 64 ), proposal: {
        schema_version: 2, project_fingerprint: "unused", scope: null,
        modules: [{ id: "module-aaaaaaaaaaaaaaaa", name: "Plugin Alpha",
          purpose: "Own plugin behavior", parent_directory: "plugins",
          directory: "plugins/plugin-alpha", specification_ids: [],
          implementation_ids: [], implementation_files: [], unit_test_ids: [],
          unit_test_files: [], dependencies: [] }, {
          id: "module-bbbbbbbbbbbbbbbb", name: "Private Child",
          purpose: "Own child behavior", parent_module_id: "module-aaaaaaaaaaaaaaaa",
          specification_ids: [], implementation_ids: [], implementation_files: [],
          unit_test_ids: [], unit_test_files: [], dependencies: [] }],
        integration_test_ids: [], unclassified_test_ids: [],
        unexamined_dependencies: [], remediation_tasks: [], cycle_resolution_plans: []
      }};
    let sOut = "", sErr = "";
    const fRun = ( aState, fzReport = () => {} ) => fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel: { aFiles: { aConfig: {
        dirs_module_parent: [ "modules", "plugins" ]
      }}}}, sDirRoot: sRoot, fWrite: ( s ) => { sOut += s; },
      fWriteErr: ( s ) => { sErr += s; }, fzReport,
      aDeps: { faContextModel: () => ({ sProblem: null, aModel: {} }) }
    });
    let sNoCandidateError = "";
    const nNoCandidate = fzApply({
      aOptions, vaRecommendation: [], aState: { maRecord: new Map() },
      aContext: { aModel: {} }, sDirRoot: sRoot, fWrite: () => {},
      fWriteErr: ( s ) => { sNoCandidateError += s; }, fzReport: () => {}
    });
    assert.strictEqual( nNoCandidate, 2 );
    assert.match( sNoCandidateError, /no current valid proposal/ );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    assert.strictEqual( fRun({ maRecord: new Map() }), 2 );
    assert.match( sErr, /requires a current acted-upon decision/ );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    sErr = "";
    const aStaleDecision = { disposition: "acted-upon",
      evidence_fingerprint: "stale-fingerprint", intent_id: "m-human1" };
    assert.strictEqual( fRun({ maRecord: new Map([[ aCandidate.id, aStaleDecision ]]) }), 2 );
    assert.match( sErr, /requires a current acted-upon decision/ );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    sErr = "";
    const aDecision = { disposition: "acted-upon",
      evidence_fingerprint: aCandidate.evidence_fingerprint, intent_id: "m-human1" };
    let aReportedMap = null;
    assert.strictEqual( fRun({ maRecord: new Map([[ aCandidate.id, aDecision ]]) },
      ( aMap ) => { aReportedMap = aMap; }), 0, sErr );
    const aStored = JSON.parse( fs.readFileSync(
      path.join( sRoot, ".concord/module-map.json" ), "utf8"
    ));
    assert.strictEqual( aStored.schema_version, 2 );
    assert.ok( Array.isArray( aStored.modules ));
    assert.strictEqual( aStored.modules[ 0 ].directory, "plugins/plugin-alpha" );
    assert.strictEqual( aStored.modules[ 1 ].directory,
      "plugins/plugin-alpha/modules/private-child" );
    assert.strictEqual( aStored.modules[ 1 ].parent_module_id,
      "module-aaaaaaaaaaaaaaaa" );
    assert.deepStrictEqual( JSON.parse( JSON.stringify( aReportedMap.modules )),
      JSON.parse( JSON.stringify( aStored.modules )));
    assert.match( sOut, /"applied": true/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-f7p165
// @proves s-q6n7w2
// @proves s-v4h8c1
// @proves s-4g2ld5
// @proves s-70d9ed
// @proves s-c2xp4n
// @proves s-8n7r4q
// @proves s-4j81xk
// @proves s-pz3md8
// @proves s-54ecb4
// @proves s-54ecb5
/* {#ut-b2a6rv} */ test( "apply submits all specification moves in one batch before accepting their module map", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-spec-" ));
  try {
    const aModel = fModelWithTwoSpecs( sRoot );
    const aOptions = { sMode: "apply", sId: "mod-1234567890abcdef" };
    const aProposal = {
      schema_version: 3, project_fingerprint: "old", scope: null,
      modules: [
        { id: "module-aaaaaaaaaaaaaaaa", name: "Alpha Module", purpose: "Alpha work.",
          parent_directory: "modules",
          specification_ids: [ "s-aaaaaa" ], implementation_ids: [],
          implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: [] },
        { id: "module-bbbbbbbbbbbbbbbb", name: "Beta Module", purpose: "Beta work.",
          parent_directory: "modules",
          specification_ids: [ "s-bbbbbb" ], implementation_ids: [],
          implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: [] }
      ],
      integration_test_ids: [], unclassified_test_ids: [],
      unexamined_dependencies: [], remediation_tasks: [], cycle_resolution_plans: [],
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [
        { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "modules/alpha-module/spec/alpha.md",
          destination_reason: "The Alpha module's existing contract file owns this behavior.",
          application: "mechanical" },
        { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
          target_path: "modules/beta-module/spec/beta.md",
          destination_reason: "The Beta module's existing contract file owns this behavior.",
          application: "mechanical" }
      ] }]
    };
    aProposal.modules = [
      { id: "module-aaaaaaaaaaaaaaaa", name: "Alpha Module", purpose: "Alpha contracts.",
        parent_directory: "modules",
        specification_ids: [ "s-aaaaaa" ], implementation_ids: [],
        implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: [] },
      { id: "module-bbbbbbbbbbbbbbbb", name: "Beta Module", purpose: "Beta contracts.",
        parent_directory: "modules",
        specification_ids: [ "s-bbbbbb" ], implementation_ids: [],
        implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: [] }
    ];
    [ "modules/alpha-module/spec/alpha.md", "modules/beta-module/spec/beta.md" ]
      .forEach(( sPath, nIndex ) => {
        const sContents = nIndex === 0 ? "Existing alpha\n" : "Existing beta\n";
        fs.mkdirSync( path.dirname( path.join( sRoot, sPath )), { recursive: true });
        fs.writeFileSync( path.join( sRoot, sPath ), sContents );
        aModel.vaSpecParsed.push({ sPath, sText: sContents, vaMarker: [] });
      });
    aProposal.project_fingerprint = faProposalContext( aModel ).sProjectFingerprint;
    const aCandidate = { id: aOptions.sId, kind: "model-proposal",
      evidence_fingerprint: "a".repeat( 64 ), proposal: aProposal };
    const aState = { maRecord: new Map([[ aCandidate.id, {
      disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
      intent_id: "m-human1"
    }]]) };
    let aFreshContext;
    const fFresh = () => {
      const vaMarker = [
        { ...aModel.vaMarker[ 0 ],
          sPath: "modules/alpha-module/spec/alpha.md" },
        { ...aModel.vaMarker[ 1 ],
          sPath: "modules/beta-module/spec/beta.md" }
      ];
      const vaSpecParsed = [ "spec/mixed.md",
        "modules/alpha-module/spec/alpha.md",
        "modules/beta-module/spec/beta.md" ]
        .map(( sPath ) => ({ sPath,
          sText: fs.readFileSync( path.join( sRoot, sPath ), "utf8" ) }));
      aFreshContext = { sProblem: null, aModel: {
        ...aModel, vaMarker, vaSpecParsed
      }};
      return aFreshContext;
    };
    let sOut = "", sErr = "", aReportMap = null, vaMoveArg = null;
    let aReportModel = null;
    const nExit = fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel }, sDirRoot: sRoot, fWrite: ( s ) => { sOut += s; },
      fWriteErr: ( s ) => { sErr += s; },
      aPreviousMap: null,
      aDeps: { faContextModel: fFresh, fzMove: ( vsArg ) => {
        vaMoveArg = vsArg;
        [ "modules/alpha-module/spec/alpha.md",
          "modules/beta-module/spec/beta.md" ].forEach(( sDest ) => {
          fs.writeFileSync( path.join( sRoot, sDest ), "moved\n" );
        });
        return 0;
      } },
      fzReport: ( aMap, aModelReported ) => {
        aReportMap = aMap;
        aReportModel = aModelReported;
      }
    });
    assert.strictEqual( nExit, 0, sErr );
    assert.deepStrictEqual( vaMoveArg, [ "#s-aaaaaa",
      "modules/alpha-module/spec/alpha.md", "#s-bbbbbb",
      "modules/beta-module/spec/beta.md" ] );
    assert.ok( fs.readFileSync( path.join( sRoot, "spec/mixed.md" ), "utf8" )
      .includes( "#s-aaaaaa" ), "the injected move handler owns source editing" );
    assert.ok( aReportMap );
    const aStoredMap = JSON.parse( fs.readFileSync(
      path.join( sRoot, ".concord/module-map.json" ), "utf8"
    ));
    assert.strictEqual( aReportMap.source_fingerprint,
      aStoredMap.source_fingerprint );
    assert.strictEqual( aReportModel, aFreshContext.aModel );
    assert.deepStrictEqual( aReportModel.vaSpecParsed.map(( aFile ) => aFile.sPath ), [
      "spec/mixed.md", "modules/alpha-module/spec/alpha.md",
      "modules/beta-module/spec/beta.md"
    ]);
    assert.match( sOut, /"applied": true/ );
    assert.match( sOut, /proposal_move_batch/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-b3f0m9
// @proves s-f956ca
// @proves s-h4p7x1
// @proves s-6x5r2m
/* {#ut-v7ove6} */ test( "apply refuses the map update when its atomic move batch fails", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-preflight-" ));
  try {
    const aModel = fModelWithTwoSpecs( sRoot );
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    const sSourceCode = "export const value = 1;\n";
    fs.writeFileSync( path.join( sRoot, "src/a.js" ), sSourceCode );
    fs.writeFileSync( path.join( sRoot, "src/core.js" ), "keep existing\n" );
    aModel.vaCode = [{ sPath: "src/a.js", sText: sSourceCode }];
    aModel.aLines.vaImplements = [{ sPath: "src/a.js", sPathCode: null,
      sReason: null, sId: "s-aaaaaa", sImplementationId: "12345678",
      nSourceStartLine: 1, nSourceEndLine: 2 }];

    const aOptions = { sMode: "apply", sId: "mod-3456789012345678" };
    const aCandidate = { id: aOptions.sId, kind: "model-proposal",
      evidence_fingerprint: "b".repeat( 64 ), proposal: {
        schema_version: 3, project_fingerprint: "old", scope: null,
        modules: [], integration_test_ids: [], unclassified_test_ids: [],
        unexamined_dependencies: [], remediation_tasks: [],
        cycle_resolution_plans: [],
        file_split_plan: [ { source_path: "src/a.js", artifact_groups: [{
            module_id: "module-aaaaaaaaaaaaaaaa",
            artifact_ids: [ "#im-12345678" ], target_path: "src/core.js",
            application: "mechanical"
          }] } ]
      }};
    const aState = { maRecord: new Map([[ aCandidate.id, {
      disposition: "acted-upon",
      evidence_fingerprint: aCandidate.evidence_fingerprint,
      intent_id: "m-human1"
    }]]) };
    let sOut = "", sErr = "";
    const nExit = fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel }, sDirRoot: sRoot,
      fWrite: ( sText ) => { sOut += sText; }, fWriteErr: ( sText ) => { sErr += sText; },
      aDeps: { fzMove: ( _vaMove, _sRoot, _fWrite, fWriteErr ) => {
        fWriteErr( "concord move: src/core.js already exists\n" );
        return 1;
      } },
      fzReport: () => {}
    });
    assert.strictEqual( nExit, 1, sErr );
    assert.match( sErr, /src\/core\.js already exists/ );
    assert.match( sErr, /move batch failed/ );
    assert.strictEqual( fs.readFileSync(
      path.join( sRoot, "spec/mixed.md" ), "utf8"
    ), aModel.vaSpecParsed[ 0 ].sText );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "spec/alpha.md" )), false );
    assert.strictEqual( fs.readFileSync(
      path.join( sRoot, "src/a.js" ), "utf8"
    ), sSourceCode );
    assert.strictEqual( fs.readFileSync(
      path.join( sRoot, "src/core.js" ), "utf8"
    ), "keep existing\n" );
    assert.strictEqual( fs.existsSync(
      path.join( sRoot, ".concord/module-map.json" )
    ), false );

    fs.rmSync( path.join( sRoot, "src/core.js" ));
    let sReindexError = "", sReindexOutput = "";
    const nReindexExit = fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel }, sDirRoot: sRoot,
      fWrite: ( sText ) => { sReindexOutput += sText; },
      fWriteErr: ( sText ) => { sReindexError += sText; }, fzReport: () => {},
      aDeps: {
        fzMove: () => {
          fs.writeFileSync( path.join( sRoot,
            "modules/alpha/spec/alpha.md" ), "moved alpha\n" );
          fs.writeFileSync( path.join( sRoot,
            "modules/beta/spec/beta.md" ), "moved beta\n" );
          fs.rmSync( path.join( sRoot, "src/a.js" ));
          fs.writeFileSync( path.join( sRoot, "src/core.js" ), "moved implementation\n" );
          return 0;
        },
        faContextModel: () => ({ sProblem: "index refresh failed" })
      }
    });
    assert.strictEqual( nReindexExit, 2 );
    assert.match( sReindexError, /moves completed but re-indexing failed: index refresh failed/ );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "src/a.js" )), false );
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "src/core.js" ), "utf8" ),
      "moved implementation\n" );
    assert.strictEqual( fs.readFileSync( path.join( sRoot,
      "modules/alpha/spec/alpha.md" ), "utf8" ),
      "moved alpha\n" );
    assert.strictEqual( fs.readFileSync( path.join( sRoot,
      "modules/beta/spec/beta.md" ), "utf8" ),
      "moved beta\n" );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    assert.strictEqual( sReindexOutput, "" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-a7d2e5
// @proves s-76a4aa
// @proves s-70d9ed
// @proves s-p8m4cz
// @proves s-19q3kw
// @proves s-aa3e22
// @proves s-d91d58
// @proves s-54ecb5
// @proves s-pz3md8
/* {#ut-a4z2mx} */ test( "apply refuses a first-map spec split when its destination is not pre-existing", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-" ));
  try {
    const aCandidate = { id: "mod-0123456789abcdef", kind: "model-proposal",
      evidence_fingerprint: "f".repeat( 64 ), proposal: {
        schema_version: 3, project_fingerprint: "old", scope: null,
        modules: [{ id: "module-0123456789abcdef", name: "Mixed Module",
          parent_directory: "modules",
          purpose: "Pending split.", specification_ids: [ "s-aaaaaa" ],
          implementation_ids: [], implementation_files: [], unit_test_ids: [],
          unit_test_files: [], dependencies: [] }],
        integration_test_ids: [], unclassified_test_ids: [], unexamined_dependencies: [],
        remediation_tasks: [{ id: "split-mixed", kind: "file-split",
          artifact_ids: [ "s-aaaaaa" ], source_path: "specs/mixed.md",
          description: "Split the mixed specification file.",
          intended_result: "The target map's module file is pure.",
          artifact_groups: [
          { module_id: "module-0123456789abcdef", artifact_ids: [ "s-aaaaaa" ],
            target_path: "specs/a.md", application: "manual" }
        ] }], cycle_resolution_plans: []
      }};
    const aModel = { vaMarker: [{ sType: "s", sId: "s-aaaaaa",
      sPath: "specs/mixed.md", bMalformed: false, bPlaceholder: false }],
      vaSpecParsed: [{ sPath: "specs/mixed.md", sText: "{#s-aaaaaa <m-aaaaaa} contract.\n" }],
      aRootRefs: { vaList: [] }, aLines: { vaImplements: [] }, vaCallTest: [],
      vaCode: [], vaTestParsed: [] };
    aCandidate.proposal.project_fingerprint = faProposalContext( aModel ).sProjectFingerprint;
    let sOut = "", sErr = "", cMove = 0;
    const nExit = fzApply({
      aOptions: { sMode: "apply", sId: aCandidate.id },
      vaRecommendation: [ aCandidate ],
      aState: { maRecord: new Map([[ aCandidate.id, {
        disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
        intent_id: "m-human1"
      }]]) },
      aContext: { aModel }, sDirRoot: sRoot,
      fWrite: ( s ) => { sOut += s; }, fWriteErr: ( s ) => { sErr += s; }, fzReport: () => {}
      , aDeps: { fzMove: () => { cMove += 1; return 0; },
        faContextModel: () => ({ sProblem: null, aModel: {} }) }
    });
    assert.strictEqual( nExit, 2 );
    assert.match( sErr, /proposal-wide preflight refused/ );
    assert.match( sErr, /not an existing specification file|regular project file/ );
    assert.strictEqual( cMove, 0, "no part of an invalid split reaches concord move" );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    assert.strictEqual( sOut, "" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-lkd5w4
/* {#ut-nezwmr} */ test( "apply preflights conflicting relocation destinations before moving or accepting", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-conflict-" ));
  try {
    const aModel = fModelWithTwoSpecs( sRoot );
    const aOptions = { sMode: "apply", sId: "mod-4567890123456789" };
    const aCandidate = { id: aOptions.sId, kind: "model-proposal",
      evidence_fingerprint: "c".repeat( 64 ), proposal: {
        schema_version: 2, project_fingerprint: "old", scope: null,
        modules: [], integration_test_ids: [], unclassified_test_ids: [],
        unexamined_dependencies: [], remediation_tasks: [], cycle_resolution_plans: [],
        file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [
          { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "modules/alpha/spec/alpha.md",
          destination_reason: "Existing Alpha specification file.", application: "mechanical" },
          { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-aaaaaa" ],
          target_path: "modules/beta/spec/beta.md",
          destination_reason: "Existing Beta specification file.", application: "mechanical" }
        ] }]
      }};
    const aModuleMap = { modules: [
      { id: "module-aaaaaaaaaaaaaaaa", directory: "modules/alpha" },
      { id: "module-bbbbbbbbbbbbbbbb", directory: "modules/beta" }
    ] };
    aCandidate.proposal.project_fingerprint = faProposalContext( aModel, {
      aModuleMap
    }).sProjectFingerprint;
    const aState = { maRecord: new Map([[ aCandidate.id, {
      disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
      intent_id: "m-human1"
    }]]) };
    let cMove = 0, sErr = "";
    const nExit = fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel }, sDirRoot: sRoot,
      aPreviousMap: aModuleMap,
      fWrite: () => {}, fWriteErr: ( s ) => { sErr += s; }, fzReport: () => {},
      aDeps: { fzMove: () => { cMove += 1; return 0; } }
    });
    assert.strictEqual( nExit, 2 );
    assert.match( sErr, /proposal-wide preflight refused/ );
    assert.strictEqual( cMove, 0 );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "spec/alpha.md" )), false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "spec/beta.md" )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-q6n7w2
/* {#ut-6a8d2f} */ test( "apply refuses when it cannot build a proposal-wide move batch", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-move-plan-error-" ));
  try {
    const aCandidate = { id: "mod-9876543210abcdef", kind: "model-proposal",
      evidence_fingerprint: "b".repeat( 64 ), proposal: {
        schema_version: 2, project_fingerprint: "old", scope: null,
        modules: [], integration_test_ids: [], unclassified_test_ids: [],
        unexamined_dependencies: [], cycle_resolution_plans: [],
        remediation_tasks: [{ kind: "file-split", artifact_groups: [
          { artifact_ids: [ "#im-12345678" ], target_path: "src/one.js",
            application: "mechanical" },
          { artifact_ids: [ "#im-12345678" ], target_path: "src/two.js",
            application: "mechanical" }
        ] }]
      }};
    let sErr = "", cMove = 0;
    const nExit = fzApply({
      aOptions: { sMode: "apply", sId: aCandidate.id },
      vaRecommendation: [ aCandidate ],
      aState: { maRecord: new Map([[ aCandidate.id, {
        disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
        intent_id: "m-human1"
      }]]) },
      aContext: { aModel: { vaMarker: [], vaCallTest: [],
        aLines: { vaImplements: [{ sReason: null, sImplementationId: "12345678",
          sPathCode: "src/source.js", nLine: 1 }] } } },
      aPreviousMap: { modules: [] }, sDirRoot: sRoot,
      fWrite: () => {}, fWriteErr: ( s ) => { sErr += s; }, fzReport: () => {},
      aDeps: { fzMove: () => { cMove += 1; return 0; } }
    });
    assert.strictEqual( nExit, 2 );
    assert.match( sErr, /cannot build the proposal-wide move batch: .*multiple move destinations/ );
    assert.strictEqual( cMove, 0 );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

