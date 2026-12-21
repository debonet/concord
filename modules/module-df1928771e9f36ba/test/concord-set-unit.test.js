"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-set.js" );
const { faProjectedIntegrity } = require( "../scripts/concord-move.js" );

const fProject = () => {
  const sRoot = fs.mkdtempSync( path.join( __dirname, "../tmp/", "concord-set-" ));
  fs.mkdirSync( path.join( sRoot, ".git" ));
  const aSource = "{#s-aaaaaa} old\n";
  fs.mkdirSync( path.join( sRoot, "spec" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "spec/a.md" ), aSource );
  const aEntry = { sId: "#s-aaaaaa", sPath: "spec/a.md", sArtifactKind: "marker",
    nStartOffset: 0, nEndOffset: Buffer.byteLength( aSource ), bSide: false };
  const faRun = ( vsArg, aCache, aDeps = {}) => {
    let sOut = "", sErr = "";
    const nExit = fzMain( vsArg, sRoot, ( s ) => { sOut += s;},
      ( s ) => { sErr += s;}, {
        faLookupIndex: () => ({ aCache, sProblem: null }),
        faProjectedIntegrity: () => ({ sProblem: null }),
        fInvalidateCachedFiles: () => {},
        faAddDirty: () => ({ sProblem: null, aDirty: {} }),
        ...aDeps
      });
    return { nExit, sOut, sErr };
  };
  return { sRoot, aEntry, faRun };
};

const faMarkerModel = ( sId, sPath = "spec/a.md", sTextRaw = " old",
  sList = " <arch" ) => ({
  vaMarker: sId === null ? [] : [{ sId: sId.slice( 1 ), sPath, sType: "s",
    sTextRaw, sList, nLine: 1, nOffset: 0, sToken: `{${sId}}`, bMalformed: false }],
  vaSpecParsed: [{ sPath, sText: `{${sId || "#s-aaaaaa"}}${sTextRaw}\n` }],
  vaCode: [], vaTestParsed: [], vaCodeRef: [], aRootRefs: {},
  aLines: { vaImplements: [] }
});

const faCheckProjection = ( sRoot, aBeforeModel, aAfterModel, aBefore,
  aDeps = {}) => (
  faProjectedIntegrity( sRoot, new Map(), aBefore, [], {
    ...aDeps,
    faContextModel: ( sAt ) => ({ sProblem: null,
      aModel: sAt === sRoot ? aBeforeModel : aAfterModel,
      reader: { sDirRoot: sAt } })
  })
);

// @proves s-r3q8vm
// @proves s-k8n2dx
// @proves s-v4c7mt
// @proves s-b9x5qa
// @proves s-u6h3pw
// @proves s-f2m7kc
// @proves s-c7d4nx
// @proves s-p6w2hr
// @proves s-y3k8vd
// @proves s-e8r5jq
// @proves s-p9n2cw
/* {#ut-9n4v2c} */ test( "sets an existing tagged payload and appends a new tagged payload", () => {
  const a = fProject();
  try{
    const aReplace = a.faRun([ "#s-aaaaaa", "spec/a.md", "{#s-aaaaaa} old\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    });
    assert.strictEqual( aReplace.nExit, 0 );
    assert.strictEqual( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ),
      "{#s-aaaaaa} old\n" );

    const aAdd = a.faRun([ "#s-bbbbbb", "spec/a.md", "{#s-bbbbbb <arch} new\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    });
    assert.strictEqual( aAdd.nExit, 0 );
    assert.match( aAdd.sOut, /#s-bbbbbb spec\/a\.md:L2 added/u );
    assert.match( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ),
      /\{#s-bbbbbb <arch\} new/u );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

// @proves s-p6w2hr
// @proves s-f2m7kc
/* {#ut-v4c9mx} */ test( "leaves source unchanged when projected integrity rejects the batch", () => {
  const a = fProject();
  try{
    const aResult = a.faRun([ "#s-aaaaaa", "spec/a.md", "{#s-aaaaaa} changed\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    }, { faProjectedIntegrity: () => ({ sProblem: "immutable marker changed" }) });
    assert.strictEqual( aResult.nExit, 1 );
    assert.match( aResult.sErr, /immutable marker changed/u );
    assert.strictEqual( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ),
      "{#s-aaaaaa} old\n" );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

/* {#ut-j6w2qp} */ test( "reports help, invalid paths, index failures, ambiguity and span failures", () => {
  const a = fProject();
  try{
    const aHelp = a.faRun([ "--help" ], { vaById: [] });
    assert.strictEqual( aHelp.nExit, 0 );
    assert.match( aHelp.sOut, /usage: concord set/u );

    assert.strictEqual( a.faRun([ "#s-aaaaaa", "../outside", "x" ], {
      vaById: []
    }).nExit, 1 );
    const aLookup = a.faRun([ "#s-aaaaaa", "spec/a.md", "x" ], null, {
      faLookupIndex: () => ({ aCache: null, sProblem: "index unavailable" })
    });
    assert.strictEqual( aLookup.nExit, 1 );
    assert.match( aLookup.sErr, /index unavailable/u );

    const aAmbiguous = a.faRun([ "#s-aaaaaa", "spec/a.md", "x" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry, a.aEntry ] ]]
    });
    assert.strictEqual( aAmbiguous.nExit, 1 );
    assert.match( aAmbiguous.sErr, /is ambiguous/u );

    const aBadSpan = a.faRun([ "#s-aaaaaa", "spec/a.md", "x" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    }, { faSpanForEntry: () => ({ sProblem: "ambiguous span" }) });
    assert.strictEqual( aBadSpan.nExit, 1 );
    assert.match( aBadSpan.sErr, /ambiguous span/u );

    const aOtherFile = a.faRun([ "#s-aaaaaa", "spec/b.md", "{#s-aaaaaa} x\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    });
    assert.strictEqual( aOtherFile.nExit, 1 );
    assert.match( aOtherFile.sErr, /use concord move/u );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

/* {#ut-x3c8vd} */ test( "rejects duplicate identity payloads and unreadable destinations", () => {
  const a = fProject();
  try{
    const aDuplicate = a.faRun([ "#s-bbbbbb", "spec/a.md",
      "{#s-bbbbbb} one {#s-bbbbbb} two\n" ], { vaById: [] });
    assert.strictEqual( aDuplicate.nExit, 1 );
    assert.match( aDuplicate.sErr, /exactly once/u );

    const fRead = jest.spyOn( fs, "readFileSync" ).mockImplementationOnce(() => {
      throw new Error( "read denied" );
    });
    try{
      const aUnreadable = a.faRun([ "#s-bbbbbb", "spec/a.md", "{#s-bbbbbb} new\n" ], {
        vaById: []
      });
      assert.strictEqual( aUnreadable.nExit, 1 );
      assert.match( aUnreadable.sErr, /cannot read.*read denied/u );
    } finally{
      fRead.mockRestore();
    }
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

/* {#ut-p9h4ks} */ test( "reports atomic write refusal without modifying the source", () => {
  const a = fProject();
  try{
    const aResult = a.faRun([ "#s-aaaaaa", "spec/a.md", "{#s-aaaaaa} changed\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    }, { fzAtomicReplace: () => ({ sProblem: "atomic write refused" }) });
    assert.strictEqual( aResult.nExit, 1 );
    assert.match( aResult.sErr, /atomic write refused/u );
    assert.strictEqual( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ),
      "{#s-aaaaaa} old\n" );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

/* {#ut-b2m7rn} */ test( "restores the source if dirty recording fails after the transaction", () => {
  const a = fProject();
  try{
    const aResult = a.faRun([ "#s-aaaaaa", "spec/a.md", "{#s-aaaaaa} changed\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    }, { faAddDirty: () => ({ sProblem: "worklist unavailable" }) });
    assert.strictEqual( aResult.nExit, 1 );
    assert.match( aResult.sErr, /worklist unavailable/u );
    assert.strictEqual( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ),
      "{#s-aaaaaa} old\n" );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

// @proves s-k8m2vx
/* {#ut-9z5k2p} */ test( "rejects projected add and immutable marker mismatches", () => {
  const a = fProject();
  try{
    const aInvalidAdd = faProjectedIntegrity( a.sRoot, new Map(),
      { vaById: [] }, [], {
        asAddTag: new Set([ "#s-bbbbbb" ]),
        maSet: new Map([[ "#s-bbbbbb", { sPath: "spec/a.md",
          sArtifactKind: "marker" } ]]),
        faContextModel: ( sAt ) => ({ sProblem: null,
          aModel: faMarkerModel( sAt === a.sRoot ? null : "#s-bbbbbb",
            sAt === a.sRoot ? "spec/a.md" : "spec/other.md", " new" ),
          reader: { sDirRoot: sAt } })
      });
    assert.match( aInvalidAdd.sProblem, /do not add exactly one #s-bbbbbb/u );

    const aMissingAdd = faProjectedIntegrity( a.sRoot, new Map(),
      { vaById: [] }, [], {
        asAddTag: new Set([ "#s-bbbbbb" ]),
        maSet: new Map([[ "#s-bbbbbb", { sPath: "spec/a.md",
          sArtifactKind: "marker" } ]]),
        faContextModel: ( sAt ) => ({ sProblem: null,
          aModel: faMarkerModel( null ), reader: { sDirRoot: sAt } })
      });
    assert.match( aMissingAdd.sProblem, /change the set of parsed tag identities/u );

    const aBeforeModel = faMarkerModel( "#s-aaaaaa", "spec/a.md", " old" );
    const aChangedMarker = faCheckProjection( a.sRoot, aBeforeModel,
      faMarkerModel( "#s-aaaaaa", "spec/a.md", " old", " <m-aaaaaa" ), {
        vaById: [[ "#s-aaaaaa", [{ ...a.aEntry, sText: " old",
          sMarkerType: "s" }] ]]
      }, { maSet: new Map([[ "#s-aaaaaa", { sPath: "spec/a.md" } ]]) });
    assert.match( aChangedMarker.sProblem, /change immutable marker s-aaaaaa/u );

    const aWrongSetPath = faCheckProjection( a.sRoot, aBeforeModel, aBeforeModel, {
      vaById: [[ "#s-aaaaaa", [{ ...a.aEntry, sText: " old",
        sMarkerType: "s" }] ]]
    }, { maSet: new Map([[ "#s-aaaaaa", { sPath: "spec/wrong.md" } ]]) });
    assert.match( aWrongSetPath.sProblem, /change the location or kind/u );

    const aUnchangedMarker = faCheckProjection( a.sRoot, aBeforeModel,
      faMarkerModel( "#s-aaaaaa", "spec/a.md", " old" ), {
        vaById: [[ "#s-aaaaaa", [{ ...a.aEntry, sText: " old",
          sMarkerType: "s" }] ]]
      }, { maSet: new Map([[ "#s-aaaaaa", { sPath: "spec/a.md" } ]]) });
    assert.strictEqual( aUnchangedMarker.sProblem, null );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

// @proves s-p6w2hr
/* {#ut-r8n3wm} */ test( "reports rollback failure when cache invalidation throws after setting", () => {
  const a = fProject();
  try{
    const aResult = a.faRun([ "#s-aaaaaa", "spec/a.md", "{#s-aaaaaa} changed\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    }, {
      fInvalidateCachedFiles: () => { throw new Error( "cache unavailable" ); },
      fsRestoreFiles: () => "rollback denied"
    });
    assert.strictEqual( aResult.nExit, 1 );
    assert.match( aResult.sErr, /cache update failed: cache unavailable/u );
    assert.match( aResult.sErr, /rollback failed: rollback denied/u );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});

// @proves s-p6w2hr
/* {#ut-v8c4y2} */ test( "reports rollback failure when dirty recording fails after setting", () => {
  const a = fProject();
  try{
    const aResult = a.faRun([ "#s-aaaaaa", "spec/a.md", "{#s-aaaaaa} changed\n" ], {
      vaById: [[ "#s-aaaaaa", [ a.aEntry ] ]]
    }, {
      faAddDirty: () => ({ sProblem: "worklist denied" }),
      fsRestoreFiles: () => "spec/a.md: restore denied"
    });
    assert.strictEqual( aResult.nExit, 1 );
    assert.match( aResult.sErr, /dirty worklist update failed/u );
    assert.match( aResult.sErr, /rollback failed/u );
    assert.match( aResult.sErr, /restore denied/u );
  } finally{
    fs.rmSync( a.sRoot, { recursive: true, force: true });
  }
});
