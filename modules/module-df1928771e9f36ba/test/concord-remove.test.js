"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faTags, fvaInboundReferences, fvaBlockingReferences, fzMain } = require(
  "../scripts/concord-remove.js"
);

const sTmp = path.resolve( __dirname, "../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

// @proves s-rm0001
// @proves s-rm0002
/* {#ut-a1b2c3} */ test( "parses one or more unique artifact tags", () => {
  expect( faTags([ "#s-abcdef", "#im-1234abcd", "#ut-a1b2c3" ]) )
    .toEqual({ vsTag: [ "#s-abcdef", "#im-1234abcd", "#ut-a1b2c3" ],
      sProblem: null });
  expect( faTags([]).sProblem ).toMatch( /at least one tag/ );
  expect( faTags([ "#s-abcdef", "#s-abcdef" ]).sProblem )
    .toMatch( /duplicate tag/ );
  expect( faTags([ "not-a-tag" ]).sProblem ).toMatch( /malformed/ );
});

// @proves s-rm0003
// @proves s-rm0004
// @proves s-rm0009
/* {#ut-d4e5f6} */ test( "indexes inbound artifact relationships and preserves their source", () => {
  const vaRef = fvaInboundReferences({
    aRootRefs: {
      vaList: [{
        aMarker: { sId: "s-source", sPath: "spec/source.md", nLine: 4 },
        vaRef: [{ sRef: "m-target" }]
      }],
      vaInclusion: [{
        aMarker: { sId: "s-source", sPath: "spec/source.md", nLine: 4 },
        aTarget: { sId: "s-target" }
      }]
    },
    aLines: {
      vaTarget: [{ sTarget: "s-target", aMarker: { sId: "p-source" },
        sPath: "spec/pointer.md", nLine: 2 }],
      vaCodeRef: [{ sTarget: "s-target", sImplementationId: "1234abcd",
        sPath: "src/a.js", nLine: 3, sKind: "implements" }],
      vaFollows: [{ sId: "g-target", sPath: "roles/a.md", nLine: 1 }],
      vaCheck: [{ sId: "i-target", sPath: "src/a.js", nLine: 6 }],
      vaDefinition: [{
        aMarker: { sId: "d-target" },
        vaUse: [{ sPath: "spec/use.md", nLine: 8 }]
      }]
    },
    vaLinkAny: [
      { sId: "s-target", sPath: "test/a.test.js", nLine: 5,
        nSourceStartLine: 4, nSourceEndLine: 8 },
      { sId: "s-target", sPath: "test/a.test.js", nLine: 12,
        nSourceStartLine: 12, nSourceEndLine: 12, bGuard: true }
    ],
    vaCallTest: [{ sUnitId: "ut-unit1", sPath: "test/a.test.js",
      nFirstLine: 5, nLastLine: 7 }],
    vaSupersession: [{ sOld: "m-old", sNew: "m-target",
      sPath: "intent/old.md", nLine: 1 }]
  });
  expect( vaRef ).toEqual(expect.arrayContaining([
    expect.objectContaining({ sTarget: "#m-target", sSource: "#s-source",
      sKind: "specification root" }),
    expect.objectContaining({ sTarget: "#s-target", sSource: "#s-source",
      sKind: "specification inclusion" }),
    expect.objectContaining({ sTarget: "#s-target", sSource: "#p-source",
      sKind: "pointer" }),
    expect.objectContaining({ sTarget: "#s-target", sSource: "#im-1234abcd",
      sKind: "implements" }),
    expect.objectContaining({ sTarget: "#s-target", sSource: "#ut-unit1",
      sKind: "test proof" }),
    expect.objectContaining({ sTarget: "#s-target", sSource: null,
      sKind: "test guard", nLine: 12 }),
    expect.objectContaining({ sTarget: "#g-target", sSource: null,
      sKind: "guidance reference" }),
    expect.objectContaining({ sTarget: "#i-target", sSource: null,
      sKind: "interactive-check relationship" }),
    expect.objectContaining({ sTarget: "#d-target", sSource: null,
      sKind: "definition use" }),
    expect.objectContaining({ sTarget: "#m-target", sSource: "#m-old",
      sKind: "motive supersession" })
  ]));
});

// @proves s-rm0003
// @proves s-rm0005
// @proves s-rm0006
// @proves s-c6p2vk
// @proves s-a9c4bw
// @proves s-rm0009
// @proves s-rm0010
// @proves s-a9c4bw
/* {#ut-g7h8j9} */ test( "allows internal references and removes complete spans transactionally", () => {
  const vaReference = [
    { sTarget: "#s-selected", sSource: "#s-selected" },
    { sTarget: "#s-selected", sSource: "#s-survivor" },
    { sTarget: "#s-selected", sSource: null }
  ];
  expect( fvaBlockingReferences(
    vaReference, new Set([ "#s-selected" ])
  )).toEqual( vaReference.slice( 1 ));

  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-unit-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    const sText = "heading\n{#s-aaaaaa} One.\n{#s-bbbbbb} Two.\n";
    const sFailure = "{#s-cccccc} Keep on cache failure.\n";
    fs.writeFileSync( path.join( sRoot, "specs/source.md" ), sText );
    fs.writeFileSync( path.join( sRoot, "specs/failure.md" ), sFailure );
    const faEntry = ( sId, sPath, sContents, nStart, nEnd ) => ({
      sId, sPath, nLine: sContents.slice( 0, nStart ).split( "\n" ).length,
      nEndLine: sContents.slice( 0, nEnd ).split( "\n" ).length,
      sArtifactKind: "marker", nStartOffset: nStart, nEndOffset: nEnd,
      bSide: false
    });
    const nFirst = sText.indexOf( "{#s-aaaaaa}" );
    const nSecond = sText.indexOf( "{#s-bbbbbb}" );
    const nFailure = 0;
    const vaEntry = [
      faEntry( "#s-aaaaaa", "specs/source.md", sText, nFirst, nSecond ),
      faEntry( "#s-bbbbbb", "specs/source.md", sText, nSecond, sText.length ),
      faEntry( "#s-cccccc", "specs/failure.md", sFailure, nFailure,
        sFailure.length )
    ];
    const aCache = { vaById: vaEntry.map(( aItem ) => [ aItem.sId, [ aItem ] ]) };
    const aProject = {
      sProblem: null,
      aModel: { aRootRefs: { vaList: [], vaInclusion: [] },
        aLines: {}, vaLinkAny: [], vaCallTest: [], vaSupersession: [] }
    };
    const faRun = ( vsArg, fInvalidateCachedFiles, aDeps = {}) => {
      let sOut = "", sErr = "";
      const nExit = fzMain(
        vsArg, sRoot, ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
        {
          faLookupIndex: () => ({ aCache, sProblem: null }),
          faContextModel: () => aProject,
          faProjectedIntegrity: () => ({ sProblem: null }),
          fInvalidateCachedFiles,
          ...aDeps
        }
      );
      return { nExit, sOut, sErr };
    };
    const aMissing = faRun([ "#s-aaaaaa", "#s-999999" ], () => {});
    expect( aMissing.nExit ).toBe( 1 );
    expect( aMissing.sErr ).toContain( "#s-999999 does not resolve" );
    const aIndexFailure = faRun([ "#s-aaaaaa" ], () => {}, {
      faLookupIndex: () => ({ aCache: null, sProblem: "index unavailable" })
    });
    expect( aIndexFailure.nExit ).toBe( 1 );
    expect( aIndexFailure.sErr ).toContain( "index unavailable" );
    const aParseFailure = faRun([ "#s-aaaaaa" ], () => {}, {
      faContextModel: () => ({ sProblem: "source parse failed" })
    });
    expect( aParseFailure.nExit ).toBe( 1 );
    expect( aParseFailure.sErr ).toContain( "source parse failed" );
    expect( fs.readFileSync( path.join( sRoot, "specs/source.md" ), "utf8" ))
      .toBe( sText );
    const aFailed = faRun([ "#s-cccccc" ], () => {}, {
      fzAtomicReplace: () => ({ sProblem: "simulated replacement failure" })
    });
    expect( aFailed.nExit ).toBe( 1 );
    expect( aFailed.sErr ).toContain( "simulated replacement failure" );
    expect( fs.readFileSync( path.join( sRoot, "specs/failure.md" ), "utf8" ))
      .toBe( sFailure );

    const aIntegrityFailure = faRun([ "#s-cccccc" ], () => {}, {
      faProjectedIntegrity: () => ({ sProblem: "simulated projected mismatch" })
    });
    expect( aIntegrityFailure.nExit ).toBe( 1 );
    expect( aIntegrityFailure.sErr ).toContain( "simulated projected mismatch" );
    expect( fs.readFileSync( path.join( sRoot, "specs/failure.md" ), "utf8" ))
      .toBe( sFailure );

    const aReplaceFailure = faRun([ "#s-cccccc" ], () => {}, {
      fzAtomicReplace: () => ({ sProblem: "simulated replacement failure" })
    });
    expect( aReplaceFailure.nExit ).toBe( 1 );
    expect( aReplaceFailure.sErr ).toContain( "simulated replacement failure" );
    expect( fs.readFileSync( path.join( sRoot, "specs/failure.md" ), "utf8" ))
      .toBe( sFailure );

    aCache.vaById.push([ "#p-dddddd", [
      faEntry( "#p-dddddd", "specs/source.md", sText, nFirst, nFirst + 2 )
    ]]);
    const aOverlap = faRun([ "#s-aaaaaa", "#p-dddddd" ], () => {});
    expect( aOverlap.nExit ).toBe( 1 );
    expect( aOverlap.sErr ).toContain( "overlapping spans" );
    expect( fs.readFileSync( path.join( sRoot, "specs/source.md" ), "utf8" ))
      .toBe( sText );
    aCache.vaById.pop();

    let cInvalidated = 0;
    const aRemoved = faRun([ "#s-aaaaaa", "#s-bbbbbb" ], () => {
      cInvalidated++;
    });
    expect( aRemoved.nExit ).toBe( 0 );
    expect( cInvalidated ).toBe( 1 );
    expect( fs.readFileSync( path.join( sRoot, "specs/source.md" ), "utf8" ))
      .toBe( "heading\n" );
    expect( aRemoved.sOut ).toContain( "#s-aaaaaa specs/source.md:" );
    expect( aRemoved.sOut ).toContain( "#s-bbbbbb specs/source.md:" );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-c6p2vk
// @proves s-a9c4bw
/* {#ut-z7p0r3} */ test( "a successful remove invalidates changed file parses and queues dirty work", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-cache-unit-" ));
  try{
    const sText = "{#s-aaaaaa <m-111111} Remove and refresh indexes.\n";
    const sFile = path.join( sRoot, "specs/source.md" );
    fs.mkdirSync( path.dirname( sFile ), { recursive: true });
    fs.writeFileSync( sFile, sText );
    const nStart = sText.indexOf( "{#s-aaaaaa" );
    const aEntry = {
      sId: "#s-aaaaaa", sPath: "specs/source.md", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: nStart, nEndOffset: sText.length,
      bSide: false
    };
    const aCache = { vaById: [[ "#s-aaaaaa", [ aEntry ] ]] };
    const aProject = {
      sProblem: null,
      aModel: { aRootRefs: { vaList: [], vaInclusion: [] },
        aLines: {}, vaLinkAny: [], vaCallTest: [], vaSupersession: [] }
    };
    let cInvalidated = 0;
    let sOut = "", sErr = "";
    const nExit = fzMain(
      [ "#s-aaaaaa" ], sRoot,
      ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
      {
        faLookupIndex: () => ({ aCache, sProblem: null }),
        faContextModel: () => aProject,
        faProjectedIntegrity: () => ({ sProblem: null }),
        fInvalidateCachedFiles(){ cInvalidated++; }
      }
    );
    expect( nExit ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( sOut ).toContain( "#s-aaaaaa specs/source.md:L1-L1 removed" );
    expect( cInvalidated ).toBe( 1 );
    expect( fs.readFileSync( sFile, "utf8" )).toBe( "" );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-rm0010
/* {#ut-r8c2v6} */ test( "cache invalidation failure restores removed source files", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-cache-failure-unit-" ));
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    const sFile = path.join( sRoot, "specs/source.md" );
    fs.mkdirSync( path.dirname( sFile ), { recursive: true });
    fs.writeFileSync( sFile, sText );
    const aEntry = {
      sId: "#s-aaaaaa", sPath: "specs/source.md", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: 0, nEndOffset: sText.length,
      bSide: false
    };
    let sOut = "", sErr = "";
    const nExit = fzMain(
      [ "#s-aaaaaa" ], sRoot,
      ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
      {
        faLookupIndex: () => ({
          aCache: { vaById: [[ "#s-aaaaaa", [ aEntry ] ]] }, sProblem: null
        }),
        faContextModel: () => ({
          sProblem: null,
          aModel: { aRootRefs: { vaList: [], vaInclusion: [] },
            aLines: {}, vaLinkAny: [], vaCallTest: [], vaSupersession: [] }
        }),
        faProjectedIntegrity: () => ({ sProblem: null }),
        fInvalidateCachedFiles(){ throw new Error( "cache unavailable" ); }
      }
    );
    expect( nExit ).toBe( 1 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toContain( "cache update failed" );
    expect( sErr ).toContain( "cache unavailable" );
    expect( fs.readFileSync( sFile, "utf8" )).toBe( sText );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-rm0010
/* {#ut-r9c3w7} */ test( "dirty worklist failure restores removed source files", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-dirty-failure-unit-" ));
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    const sFile = path.join( sRoot, "specs/source.md" );
    fs.mkdirSync( path.dirname( sFile ), { recursive: true });
    fs.writeFileSync( sFile, sText );
    const aEntry = {
      sId: "#s-aaaaaa", sPath: "specs/source.md", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: 0, nEndOffset: sText.length,
      bSide: false
    };
    let sOut = "", sErr = "";
    const nExit = fzMain(
      [ "#s-aaaaaa" ], sRoot,
      ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
      {
        faLookupIndex: () => ({
          aCache: { vaById: [[ "#s-aaaaaa", [ aEntry ] ]] }, sProblem: null
        }),
        faContextModel: () => ({
          sProblem: null,
          aModel: { aRootRefs: { vaList: [], vaInclusion: [] },
            aLines: {}, vaLinkAny: [], vaCallTest: [], vaSupersession: [] }
        }),
        faProjectedIntegrity: () => ({ sProblem: null }),
        fInvalidateCachedFiles(){},
        faAddDirty: () => ({ sProblem: "worklist unavailable" })
      }
    );
    expect( nExit ).toBe( 1 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toContain( "dirty worklist update failed" );
    expect( sErr ).toContain( "worklist unavailable" );
    expect( fs.readFileSync( sFile, "utf8" )).toBe( sText );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-rm0001
/* {#ut-z8p1s4} */ test( "malformed remove arguments print usage and exit with status 2", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-usage-unit-" ));
  try{
    let sOut = "", sErr = "";
    const nExit = fzMain(
      [ "not-a-tag" ], sRoot,
      ( s ) => { sOut += s;}, ( s ) => { sErr += s;}
    );
    expect( nExit ).toBe( 2 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toContain( "usage: concord remove" );
    expect( sErr ).toContain( "malformed tag argument: not-a-tag" );
    expect( fs.readdirSync( sRoot )).toEqual( [] );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-rm0002
// @proves s-rm0010
/* {#ut-z9p2s5} */ test( "refuses an invalid parsed span before changing its source", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-span-unit-" ));
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    const sFile = path.join( sRoot, "specs/source.md" );
    fs.mkdirSync( path.dirname( sFile ), { recursive: true });
    fs.writeFileSync( sFile, sText );
    const aEntry = {
      sId: "#s-aaaaaa", sPath: "specs/source.md", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: 0, nEndOffset: sText.length + 1,
      bSide: false
    };
    let sOut = "", sErr = "", cInvalidated = 0;
    const nExit = fzMain(
      [ "#s-aaaaaa" ], sRoot,
      ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
      {
        faLookupIndex: () => ({
          aCache: { vaById: [[ "#s-aaaaaa", [ aEntry ] ]] }, sProblem: null
        }),
        fInvalidateCachedFiles(){ cInvalidated++; }
      }
    );
    expect( nExit ).toBe( 1 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toContain( "parsed source span is missing or ambiguous" );
    expect( cInvalidated ).toBe( 0 );
    expect( fs.readFileSync( sFile, "utf8" )).toBe( sText );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-rm0010
/* {#ut-7s8j3m} */ test( "reports rollback failure after dirty worklist failure", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-dirty-rollback-unit-" ));
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    const sFile = path.join( sRoot, "specs/source.md" );
    fs.mkdirSync( path.dirname( sFile ), { recursive: true });
    fs.writeFileSync( sFile, sText );
    const aEntry = { sId: "#s-aaaaaa", sPath: "specs/source.md", nLine: 1,
      nEndLine: 1, sArtifactKind: "marker", nStartOffset: 0,
      nEndOffset: Buffer.byteLength( sText ), bSide: false };
    let sErr = "";
    const nExit = fzMain([ "#s-aaaaaa" ], sRoot, () => {},
      ( s ) => { sErr += s;}, {
        faLookupIndex: () => ({ aCache: { vaById: [[ "#s-aaaaaa", [ aEntry ] ]] }, sProblem: null }),
        faContextModel: () => ({ sProblem: null, aModel: { aRootRefs: { vaList: [], vaInclusion: [] }, aLines: {}, vaLinkAny: [], vaCallTest: [], vaSupersession: [] } }),
        faProjectedIntegrity: () => ({ sProblem: null }),
        fInvalidateCachedFiles(){},
        faAddDirty: () => ({ sProblem: "worklist unavailable" }),
        fsRestoreFiles: () => "specs/source.md: restore denied"
      });
    expect( nExit ).toBe( 1 );
    expect( sErr ).toContain( "dirty worklist update failed" );
    expect( sErr ).toContain( "rollback failed: specs/source.md: restore denied" );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-rm0010
/* {#ut-8t9k4n} */ test( "reports rollback failure after cache invalidation failure", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-cache-rollback-unit-" ));
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    const sFile = path.join( sRoot, "specs/source.md" );
    fs.mkdirSync( path.dirname( sFile ), { recursive: true });
    fs.writeFileSync( sFile, sText );
    const aEntry = { sId: "#s-aaaaaa", sPath: "specs/source.md", nLine: 1,
      nEndLine: 1, sArtifactKind: "marker", nStartOffset: 0,
      nEndOffset: Buffer.byteLength( sText ), bSide: false };
    let sErr = "";
    const nExit = fzMain([ "#s-aaaaaa" ], sRoot, () => {},
      ( s ) => { sErr += s;}, {
        faLookupIndex: () => ({ aCache: { vaById: [[ "#s-aaaaaa", [ aEntry ] ]] }, sProblem: null }),
        faContextModel: () => ({ sProblem: null, aModel: { aRootRefs: { vaList: [], vaInclusion: [] }, aLines: {}, vaLinkAny: [], vaCallTest: [], vaSupersession: [] } }),
        faProjectedIntegrity: () => ({ sProblem: null }),
        fInvalidateCachedFiles(){ throw new Error( "cache unavailable" );},
        fsRestoreFiles: () => "specs/source.md: restore denied"
      });
    expect( nExit ).toBe( 1 );
    expect( sErr ).toContain( "cache update failed: cache unavailable" );
    expect( sErr ).toContain( "rollback failed: specs/source.md: restore denied" );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});
