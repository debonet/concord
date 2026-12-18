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
    { sType: "s", sId: "s-bbbbbb", sPath: "spec/mixed.md", nLine: 11, nBlock: 5 }
  ];
  const aFile = { sPath: "spec/mixed.md", sText, vsLine,
    vaBlock: faBlock, vaMarker };
  fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "spec/mixed.md" ), sText );
  return {
    vaMarker, vaSpecParsed: [ aFile ], aLines: { vaImplements: [] },
    vaCallTest: [], vaCode: []
  };
};

// @proves s-f7p165
// @proves s-9b0v9c
/* {#ut-v5q2pd} */ test( "preflights unchanged specification statements with heading context", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-apply-plan-" ));
  try {
    const aModel = fSpecModel( sRoot );
    const aPlan = faApplyPlan( sRoot, aModel, { file_split_plan: [{
      source_path: "spec/mixed.md", artifact_groups: [
        { module_id: "module-aaaaaaaaaaaaaaaa", artifact_ids: [ "s-aaaaaa" ],
          target_path: "spec/alpha.md", application: "mechanical" },
        { module_id: "module-bbbbbbbbbbbbbbbb", artifact_ids: [ "s-bbbbbb" ],
          target_path: "spec/beta.md", application: "mechanical" }
      ]
    }] });
    assert.strictEqual( aPlan.bReady, true, JSON.stringify( aPlan.vaManual ));
    const aAlpha = aPlan.vaOperation.find(( aOp ) => aOp.target_path === "spec/alpha.md" );
    const aBeta = aPlan.vaOperation.find(( aOp ) => aOp.target_path === "spec/beta.md" );
    assert.ok( aAlpha.content.includes( "{#s-aaaaaa <m-aaa111} Alpha obligation." ));
    assert.ok( aAlpha.content.includes( "## Alpha" ));
    assert.ok( aBeta.content.includes( "{#s-bbbbbb <m-bbb222} Beta obligation." ));
    assert.ok( aBeta.content.includes( "## Beta" ));
    const aSource = aPlan.vaOperation.find(( aOp ) => aOp.kind === "rewrite-spec" );
    assert.ok( !aSource.content.includes( "#s-aaaaaa" ));
    assert.ok( !aSource.content.includes( "#s-bbbbbb" ));
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "spec/mixed.md" ), "utf8" ),
      aModel.vaSpecParsed[ 0 ].sText, "planning does not edit the source file" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-dpw59n
/* {#ut-c6m3rb} */ test( "plans a whole code-file move only to a safe sibling path", () => {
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
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
