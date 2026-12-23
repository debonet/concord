"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faApplyPlan } = require( "../scripts/module-proposal-apply-plan.js" );
const sTmp = path.join( __dirname, "../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

const fSpecModel = ( sRoot ) => {
  const sText = "# Mixed contracts\n\nStatement ids: complete\n\n"
    + "## Alpha\n\n* {#s-aaaaaa <m-aaa111} Alpha obligation.\n\n"
    + "## Beta\n\n* {#s-bbbbbb <m-bbb222} Beta obligation.\n";
  const vsLine = sText.split( "\n" );
  const faBlock = [
    { nBlock: 0, sKind: "heading", sText: vsLine[ 0 ], vnLine: [ 0 ] },
    { nBlock: 1, sKind: "paragraph", sText: vsLine[ 2 ], vnLine: [ 2 ] },
    { nBlock: 2, sKind: "heading", sText: vsLine[ 4 ], vnLine: [ 4 ] },
    { nBlock: 3, sKind: "bullet", sText: vsLine[ 6 ], vnLine: [ 6 ] },
    { nBlock: 4, sKind: "heading", sText: vsLine[ 8 ], vnLine: [ 8 ] },
    { nBlock: 5, sKind: "bullet", sText: vsLine[ 10 ], vnLine: [ 10 ] }
  ];
  const vaMarker = [
    { sType: "s", sId: "s-aaaaaa", sPath: "spec/mixed.md", nLine: 7, nBlock: 3 },
    { sType: "s", sId: "s-bbbbbb", sPath: "spec/mixed.md", nLine: 11, nBlock: 5 },
    { sType: "s", sId: "s-cccccc", sPath: "spec/alpha.md", nLine: 5, nBlock: 1 },
    { sType: "s", sId: "s-dddddd", sPath: "spec/beta.md", nLine: 5, nBlock: 1 }
  ];
  const aFile = { sPath: "spec/mixed.md", sText, vsLine,
    vaBlock: faBlock, vaMarker };
  const sAlpha = "# Alpha contracts\n\nStatement ids: complete\n\n* {#s-cccccc <m-ccc111} Existing alpha contract.\n";
  const sBeta = "# Beta contracts\n\nStatement ids: complete\n\n* {#s-dddddd <m-ddd111} Existing beta contract.\n";
  fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "spec/mixed.md" ), sText );
  fs.writeFileSync( path.join( sRoot, "spec/alpha.md" ), sAlpha );
  fs.writeFileSync( path.join( sRoot, "spec/beta.md" ), sBeta );
  const aAlpha = { sPath: "spec/alpha.md", sText: sAlpha, vaMarker: [ vaMarker[ 2 ] ] };
  const aBeta = { sPath: "spec/beta.md", sText: sBeta, vaMarker: [ vaMarker[ 3 ] ] };
  return {
    vaMarker, vaSpecParsed: [ aFile, aAlpha, aBeta ], aLines: { vaImplements: [] },
    vaCallTest: [], vaCode: []
  };
};

// @proves s-f7p165
// @proves s-9b0v9c
// @proves s-c7q4m2
// @proves s-f2d815
// @proves s-eed814
// @proves s-00ee40
// @proves s-aa3e22
// @proves s-d91d58
/* {#ut-v5q2pd} */ test( "plans spec-tag moves only into existing indexed specification files", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-apply-plan-" ));
  try {
    const aModel = fSpecModel( sRoot );
    const aPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "spec/mixed.md", artifact_groups: [
        { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical",
          destination_reason: "The existing Alpha contracts file owns this obligation." },
        { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
          target_path: "spec/beta.md", application: "mechanical",
          destination_reason: "The existing Beta contracts file owns this obligation." }
      ]
    }] });
    assert.strictEqual( aPlan.bReady, true, JSON.stringify( aPlan.vaManual ));
    const aAlpha = aPlan.vaOperation.find(( aOp ) => aOp.target_path === "spec/alpha.md" );
    const aBeta = aPlan.vaOperation.find(( aOp ) => aOp.target_path === "spec/beta.md" );
    assert.deepStrictEqual( aAlpha, { kind: "move-spec-tags",
      source_path: "spec/mixed.md", target_path: "spec/alpha.md", tags: [ "s-aaaaaa" ] });
    assert.deepStrictEqual( aBeta, { kind: "move-spec-tags",
      source_path: "spec/mixed.md", target_path: "spec/beta.md", tags: [ "s-bbbbbb" ] });
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "spec/mixed.md" ), "utf8" ),
      aModel.vaSpecParsed[ 0 ].sText, "planning does not edit the source file" );
    assert.ok( fs.readFileSync( path.join( sRoot, "spec/alpha.md" ), "utf8" )
      .includes( "Existing alpha contract." ), "the existing destination is left for concord move" );

    const aManualPlan = faApplyPlan( sRoot, aModel, { remediation_tasks: [{
      kind: "file-split", source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
        target_path: "spec/alpha.md", application: "manual"
      }]
    }] });
    assert.strictEqual( aManualPlan.bReady, true );
    assert.deepStrictEqual( aManualPlan.vaOperation, [] );
    assert.deepStrictEqual( aManualPlan.vaManual[ 0 ].artifact_ids, [ "s-aaaaaa" ] );
    assert.match( aManualPlan.vaManual[ 0 ].reason, /fixer work/ );

    const aMissingArtifactPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-not-indexed" ],
        target_path: "spec/missing.md", application: "mechanical"
      }]
    }] });
    assert.strictEqual( aMissingArtifactPlan.bReady, false,
      "the planner must reject a requested artifact absent from the current index" );
    assert.deepStrictEqual( aMissingArtifactPlan.vaOperation, [] );
    assert.match( JSON.stringify( aMissingArtifactPlan.vaManual ), /s-not-indexed/ );

    const aMissingMarkerModel = {
      ...aModel,
      vaSpecParsed: [{ ...aModel.vaSpecParsed[ 0 ], vaMarker: [] }]
    };
    const aMissingMarkerPlan = faApplyPlan( sRoot, aMissingMarkerModel, {
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
        target_path: "spec/alpha.md", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aMissingMarkerPlan.bReady, false );
    assert.match( aMissingMarkerPlan.vaManual[ 0 ].reason, /statement marker is absent/ );

    const aMissingBlockModel = {
      ...aModel,
      vaSpecParsed: [{ ...aModel.vaSpecParsed[ 0 ],
        vaBlock: aModel.vaSpecParsed[ 0 ].vaBlock.filter(( aBlock ) => aBlock.nBlock !== 3 ) }]
    };
    const aMissingBlockPlan = faApplyPlan( sRoot, aMissingBlockModel, {
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
        target_path: "spec/alpha.md", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aMissingBlockPlan.bReady, false );
    assert.match( aMissingBlockPlan.vaManual[ 0 ].reason, /statement block is absent/ );

    const aMixedBlockModel = {
      ...aModel,
      vaSpecParsed: [{ ...aModel.vaSpecParsed[ 0 ],
        vaMarker: aModel.vaSpecParsed[ 0 ].vaMarker.map(( aMarker ) => (
          aMarker.sId === "s-bbbbbb" ? { ...aMarker, nBlock: 3 } : aMarker
        )) }]
    };
    const aMixedBlockPlan = faApplyPlan( sRoot, aMixedBlockModel, {
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [
        { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical" },
        { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
          target_path: "spec/beta.md", application: "mechanical" }
      ] }]
    });
    assert.strictEqual( aMixedBlockPlan.bReady, false );
    assert.match( JSON.stringify( aMixedBlockPlan.vaManual ), /different destinations or modules/ );

    const aWrongDestinationPlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
        target_path: "../outside/alpha.md", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aWrongDestinationPlan.bReady, false );
    assert.match( aWrongDestinationPlan.vaManual[ 0 ].reason, /pre-existing indexed regular file/ );

    const aOccupiedSpecDestination = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
        target_path: "spec/alpha.md", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aOccupiedSpecDestination.bReady, true,
      "existing indexed spec destinations are valid" );
    assert.strictEqual( aOccupiedSpecDestination.vaOperation[ 0 ].target_path,
      "spec/alpha.md" );

    const aMissingTargetPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "spec/mixed.md", artifact_groups: [
        { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical" },
        { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
          target_path: "spec/new.md", application: "mechanical" }
      ]
    }] });
    assert.strictEqual( aMissingTargetPlan.bReady, false );
    assert.deepStrictEqual( aMissingTargetPlan.vaOperation, [],
      "one invalid target refuses the entire planned split batch" );
    assert.strictEqual( fs.existsSync( path.join( sRoot, "spec/new.md" )), false );

    const aDuplicateTargetPlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [
        { source_path: "spec/mixed.md", artifact_groups: [{
          module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical"
        }] },
        { source_path: "spec/mixed.md", artifact_groups: [{
          module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical"
        }] }
      ]
    });
    assert.strictEqual( aDuplicateTargetPlan.bReady, false );
    assert.deepStrictEqual( aDuplicateTargetPlan.vaOperation, [] );
    assert.match( aDuplicateTargetPlan.vaManual[ 0 ].reason, /same destination/ );

    const aNonMarkdownSourceModel = { ...aModel,
      vaMarker: [{ sType: "s", sId: "s-plain", sPath: "spec/plain.txt" }]
    };
    const aNonMarkdownSourcePlan = faApplyPlan( sRoot, aNonMarkdownSourceModel, {
      file_split_plan: [{ source_path: "spec/plain.txt", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-plain" ],
        target_path: "spec/plain-copy.md", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aNonMarkdownSourcePlan.bReady, false );
    assert.match( aNonMarkdownSourcePlan.vaManual[ 0 ].reason, /not a Markdown file/ );

    fs.writeFileSync( path.join( sRoot, "spec/mixed.md" ),
      aModel.vaSpecParsed[ 0 ].sText + "\nchanged after indexing\n" );
    const aStalePlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "spec/mixed.md", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
        target_path: "spec/alpha.md", application: "mechanical"
      }]
    }] });
    assert.strictEqual( aStalePlan.bReady, false,
      "a stale source blocks the automatic move plan" );
    assert.deepStrictEqual( aStalePlan.vaOperation, [] );
    assert.match( aStalePlan.vaManual[ 0 ].reason, /does not match the indexed file/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-dpw59n
// @proves s-r2m8w5
// @proves s-c7q4m2
// @proves s-b9v3k6
/* {#ut-c6m3rb} */ test( "plans whole code and test file moves only to safe sibling paths", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-apply-plan-" ));
  try {
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "src/a.js" ), "export const value = 1;\n" );
    const aModel = {
      vaMarker: [], vaSpecParsed: [], vaCallTest: [],
      vaCode: [{ sPath: "src/a.js", sText: "export const value = 1;\n" }],
      aLines: { vaImplements: [{ sPath: "src/a.js", sReason: null, sId: "s-a",
        sImplementationId: "12345678", nSourceStartLine: 1, nSourceEndLine: 2 } ] }
    };
    const aPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }]
    }] });
    assert.strictEqual( aPlan.bReady, true, JSON.stringify( aPlan.vaManual ));
    assert.deepStrictEqual( aPlan.vaOperation.map(( aOp ) => aOp.kind ), [ "rename" ]);
    assert.strictEqual( fs.existsSync( path.join( sRoot, "src/a.js" )), true,
      "planning never moves the source" );

    const aSamePathPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/a.js", application: "mechanical"
      }]
    }] });
    assert.strictEqual( aSamePathPlan.bReady, true );
    assert.deepStrictEqual( aSamePathPlan.vaOperation, [],
      "an artifact already at its declared destination requires no operation" );

    const aNestedPathPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/sub/core.js", application: "mechanical"
      }]
    }] });
    assert.deepStrictEqual( aNestedPathPlan.vaOperation, [] );
    assert.match( aNestedPathPlan.vaManual[ 0 ].reason, /safe sibling path/ );

    fs.writeFileSync( path.join( sRoot, "src/a.js.concord" ),
      "--- a/src/a.js\n+++ b/src/a.js\n@@ -0,0 +1 @@\n+@implements s-a\n" );
    const aSidecarPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }]
    }] });
    assert.deepStrictEqual( aSidecarPlan.vaOperation, [],
      "sidecar-backed files are not renamed automatically" );
    assert.match( aSidecarPlan.vaManual[ 0 ].reason, /sidecar|references|ownership|sibling/i );

    fs.rmSync( path.join( sRoot, "src/a.js.concord" ));
    fs.writeFileSync( path.join( sRoot, "src/core.js" ), "existing destination\n" );
    const aOccupiedPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }]
    }] });
    assert.deepStrictEqual( aOccupiedPlan.vaOperation, [] );
    assert.match( aOccupiedPlan.vaManual[ 0 ].reason, /target path already exists/ );

    fs.rmSync( path.join( sRoot, "src/core.js" ));
    aModel.vaCode[ 0 ].sText = "import(runtimeSpecifier);\n";
    const aDynamicDependencyPlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }] }]
    });
    assert.deepStrictEqual( aDynamicDependencyPlan.vaOperation, [],
      "dynamic dependencies keep the file move in manual remediation" );
    assert.ok( aDynamicDependencyPlan.vaManual.length > 0 );

    aModel.vaCode[ 0 ].sText = 'import "./helper.js";\n';
    aModel.vaCode.push({ sPath: "src/helper.js", sText: "export const helper = true;\n" });
    const aStaticDependencyPlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }] }]
    });
    assert.deepStrictEqual( aStaticDependencyPlan.vaOperation, [] );
    assert.match( aStaticDependencyPlan.vaManual[ 0 ].reason, /path references/ );

    aModel.vaCode[ 0 ].sText = "export const value = 1;\n";
    aModel.vaTestParsed = [{ sPath: "test/example.test.js",
      sText: 'import "../src/a.js";\n' }];
    const aTestReferencePlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }] }]
    });
    assert.deepStrictEqual( aTestReferencePlan.vaOperation, [] );
    assert.match( aTestReferencePlan.vaManual[ 0 ].reason, /path references/ );

    aModel.vaTestParsed = [{ sPath: "test/example.test.js",
      sText: 'import assert from "node:assert";\n' }];
    const aExternalTestDependencyPlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aExternalTestDependencyPlan.bReady, true );
    assert.deepStrictEqual( aExternalTestDependencyPlan.vaOperation.map(( aOp ) => aOp.kind ), [ "rename" ] );

    aModel.vaTestParsed = [{ sPath: "test/example.test.js",
      sText: "require(runtimeSpecifier);\n" }];
    const aUnexaminedTestDependencyPlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }] }]
    });
    assert.deepStrictEqual( aUnexaminedTestDependencyPlan.vaOperation, [] );
    assert.match( aUnexaminedTestDependencyPlan.vaManual[ 0 ].reason, /path references/ );

    fs.rmSync( path.join( sRoot, "src/a.js" ));
    aModel.vaTestParsed = [];
    const aMissingSourcePlan = faApplyPlan( sRoot, aModel, {
      file_split_plan: [{ source_path: "src/a.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#im-12345678" ],
        target_path: "src/core.js", application: "mechanical"
      }] }]
    });
    assert.deepStrictEqual( aMissingSourcePlan.vaOperation, [] );
    assert.match( aMissingSourcePlan.vaManual[ 0 ].reason, /source file is missing/ );

    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "test/a.test.js" ),
      "test('one module', () => {});\n" );
    const aTestModel = {
      vaMarker: [], vaSpecParsed: [],
      vaCallTest: [{ sUnitId: "#ut-moved01", sPath: "test/a.test.js" }],
      vaCode: [], vaTestParsed: [],
      aLines: { vaImplements: [] }
    };
    const aTestMovePlan = faApplyPlan( sRoot, aTestModel, {
      file_split_plan: [{ source_path: "test/a.test.js", artifact_groups: [{
        module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "#ut-moved01" ],
        target_path: "test/b.test.js", application: "mechanical"
      }] }]
    });
    assert.strictEqual( aTestMovePlan.bReady, true, JSON.stringify( aTestMovePlan.vaManual ));
    assert.deepStrictEqual( aTestMovePlan.vaOperation.map(( aOp ) => aOp.kind ), [ "rename" ] );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
