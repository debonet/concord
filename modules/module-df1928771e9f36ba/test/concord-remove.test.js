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
    vaLinkAny: [{ sId: "s-target", sPath: "test/a.test.js", nLine: 5,
      nSourceStartLine: 4, nSourceEndLine: 8 }],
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
// @proves s-rm0007
// @proves s-rm0009
// @proves s-rm0010
// @proves s-rm0013
// @proves s-rm0017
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
    const faRun = ( vsArg, fClearCache ) => {
      let sOut = "", sErr = "";
      const nExit = fzMain(
        vsArg, sRoot, ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
        {
          faLookupIndex: () => ({ aCache, sProblem: null }),
          faContextModel: () => aProject,
          faProjectedIntegrity: () => ({ sProblem: null }),
          fClearCache
        }
      );
      return { nExit, sOut, sErr };
    };
    const aMissing = faRun([ "#s-aaaaaa", "#s-999999" ], () => {});
    expect( aMissing.nExit ).toBe( 1 );
    expect( aMissing.sErr ).toContain( "#s-999999 does not resolve" );
    expect( fs.readFileSync( path.join( sRoot, "specs/source.md" ), "utf8" ))
      .toBe( sText );
    const aFailed = faRun([ "#s-cccccc" ], () => {
      throw new Error( "cache unavailable" );
    });
    expect( aFailed.nExit ).toBe( 1 );
    expect( aFailed.sErr ).toContain( "unable to invalidate cache" );
    expect( fs.readFileSync( path.join( sRoot, "specs/failure.md" ), "utf8" ))
      .toBe( sFailure );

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
