"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzApply, faProposalMoveArgs } = require( "../scripts/module-proposal-apply.js" );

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
  return { vaMarker, vaSpecParsed: [ aFile ], vaCode: [], vaCallTest: [],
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
/* {#ut-k8r3mw} */ test( "modularize apply requires a recorded human decision and stores a pure map", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-" ));
  try {
    const aOptions = { sMode: "apply", sId: "mod-0123456789abcdef" };
    const aCandidate = { id: aOptions.sId, kind: "model-proposal",
      evidence_fingerprint: "f".repeat( 64 ), proposal: {
        schema_version: 2, project_fingerprint: "unused", scope: null,
        modules: [], integration_test_ids: [], unclassified_test_ids: [],
        unexamined_dependencies: [], remediation_tasks: [], cycle_resolution_plans: []
      }};
    let sOut = "", sErr = "";
    const fRun = ( aState, fzReport = () => {} ) => fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel: {} }, sDirRoot: sRoot, fWrite: ( s ) => { sOut += s; },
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
    aStored.modules.forEach(( aModule ) => assert.strictEqual(
      aModule.directory, "modules/" + aModule.id
    ));
    assert.deepStrictEqual( JSON.parse( JSON.stringify( aReportedMap.modules )),
      JSON.parse( JSON.stringify( aStored.modules )));
    assert.match( sOut, /"applied": true/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-f7p165
// @proves s-q6n7w2
// @proves s-v4h8c1
// @proves s-d9w3e6
// @proves s-70d9ed
// @proves s-c2xp4n
/* {#ut-b2a6rv} */ test( "apply submits all specification moves in one batch before accepting their module map", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-spec-" ));
  try {
    const aModel = fModelWithTwoSpecs( sRoot );
    const aOptions = { sMode: "apply", sId: "mod-1234567890abcdef" };
    const aProposal = {
      schema_version: 2, project_fingerprint: "old", scope: null,
      modules: [
        { id: "module-aaaaaaaaaaaaaaaa", name: "Alpha", purpose: "Alpha work.",
          specification_ids: [ "s-aaaaaa" ], implementation_ids: [],
          implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: [] },
        { id: "module-bbbbbbbbbbbbbbbb", name: "Beta", purpose: "Beta work.",
          specification_ids: [ "s-bbbbbb" ], implementation_ids: [],
          implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: [] }
      ],
      integration_test_ids: [], unclassified_test_ids: [],
      unexamined_dependencies: [], remediation_tasks: [], cycle_resolution_plans: [],
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [
        { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical" },
        { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
          target_path: "spec/beta.md", application: "mechanical" }
      ] }]
    };
    const aCandidate = { id: aOptions.sId, kind: "model-proposal",
      evidence_fingerprint: "a".repeat( 64 ), proposal: aProposal };
    const aState = { maRecord: new Map([[ aCandidate.id, {
      disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
      intent_id: "m-human1"
    }]]) };
    let aFreshContext;
    const fFresh = () => {
      const vaMarker = [
        { ...aModel.vaMarker[ 0 ], sPath: "spec/alpha.md" },
        { ...aModel.vaMarker[ 1 ], sPath: "spec/beta.md" }
      ];
      const vaSpecParsed = [ "spec/mixed.md", "spec/alpha.md", "spec/beta.md" ]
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
      aDeps: { faContextModel: fFresh, fzMove: ( vsArg ) => {
        vaMoveArg = vsArg;
        [ "spec/alpha.md", "spec/beta.md" ].forEach(( sDest ) => {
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
    assert.deepStrictEqual( vaMoveArg, [ "#s-aaaaaa", "spec/alpha.md",
      "#s-bbbbbb", "spec/beta.md" ] );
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
      "spec/mixed.md", "spec/alpha.md", "spec/beta.md"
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
        schema_version: 2, project_fingerprint: "old", scope: null,
        modules: [], integration_test_ids: [], unclassified_test_ids: [],
        unexamined_dependencies: [], remediation_tasks: [],
        cycle_resolution_plans: [],
        file_split_plan: [
          { source_path: "spec/mixed.md", artifact_groups: [
            { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
              target_path: "spec/alpha.md", application: "mechanical" },
            { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
              target_path: "spec/beta.md", application: "mechanical" }
          ] },
          { source_path: "src/a.js", artifact_groups: [{
            module_id: "module-aaaaaaaaaaaaaaaa",
            artifact_ids: [ "#im-12345678" ], target_path: "src/core.js",
            application: "mechanical"
          }] }
        ]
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
    assert.strictEqual( nExit, 1 );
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
          fs.writeFileSync( path.join( sRoot, "spec/alpha.md" ), "moved alpha\n" );
          fs.writeFileSync( path.join( sRoot, "spec/beta.md" ), "moved beta\n" );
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
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "spec/alpha.md" ), "utf8" ),
      "moved alpha\n" );
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "spec/beta.md" ), "utf8" ),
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
/* {#ut-a4z2mx} */ test( "modularize apply activates the accepted map while split work remains", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-mod-apply-" ));
  try {
    const aCandidate = { id: "mod-0123456789abcdef", kind: "model-proposal",
      evidence_fingerprint: "f".repeat( 64 ), proposal: {
        schema_version: 2, project_fingerprint: "old", scope: null,
        modules: [{ id: "module-0123456789abcdef", name: "Mixed Module",
          purpose: "Pending split.", specification_ids: [ "s-aaaaaa" ],
          implementation_ids: [], implementation_files: [], unit_test_ids: [],
          unit_test_files: [], dependencies: [] }],
        integration_test_ids: [], unexamined_dependencies: [],
        remediation_tasks: [{ id: "split-mixed", kind: "file-split",
          artifact_ids: [ "s-aaaaaa" ], source_path: "specs/mixed.md",
          description: "Split the mixed specification file.",
          intended_result: "The target map's module file is pure.",
          artifact_groups: [
          { module_id: "module-0123456789abcdef", artifact_ids: [ "s-aaaaaa" ],
            target_path: "specs/a.md", application: "manual" }
        ] }], cycle_resolution_plans: []
      }};
    let sOut = "";
    assert.strictEqual( fzApply({
      aOptions: { sMode: "apply", sId: aCandidate.id },
      vaRecommendation: [ aCandidate ],
      aState: { maRecord: new Map([[ aCandidate.id, {
        disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
        intent_id: "m-human1"
      }]]) },
      aContext: { aModel: { vaMarker: [{ sId: "s-aaaaaa",
        sPath: "specs/mixed.md" }], aLines: { vaImplements: [] }, vaCallTest: [] } }, sDirRoot: sRoot,
      fWrite: ( s ) => { sOut += s; }, fWriteErr: () => {}, fzReport: () => {}
      , aDeps: { fzMove: () => 0,
        faContextModel: () => ({ sProblem: null, aModel: {} }) }
    }), 0 );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), true );
    const aMap = JSON.parse( fs.readFileSync(
      path.join( sRoot, ".concord/module-map.json" ), "utf8"
    ));
    assert.deepStrictEqual( aMap.pending_remediation.map(( aTask ) => aTask.id ), [ "split-mixed" ]);
    assert.match( sOut, /proposal_move_batch/ );
    assert.match( sOut, /specs\/a\.md/ );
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
            target_path: "spec/alpha.md", application: "mechanical" },
          { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-aaaaaa" ],
            target_path: "spec/beta.md", application: "mechanical" }
        ] }]
      }};
    const aState = { maRecord: new Map([[ aCandidate.id, {
      disposition: "acted-upon", evidence_fingerprint: aCandidate.evidence_fingerprint,
      intent_id: "m-human1"
    }]]) };
    let cMove = 0, sErr = "";
    const nExit = fzApply({
      aOptions, vaRecommendation: [ aCandidate ], aState,
      aContext: { aModel }, sDirRoot: sRoot,
      fWrite: () => {}, fWriteErr: ( s ) => { sErr += s; }, fzReport: () => {},
      aDeps: { fzMove: () => { cMove += 1; return 0; } }
    });
    assert.strictEqual( nExit, 2 );
    assert.match( sErr, /multiple move destinations/ );
    assert.strictEqual( cMove, 0 );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "spec/alpha.md" )), false );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "spec/beta.md" )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

