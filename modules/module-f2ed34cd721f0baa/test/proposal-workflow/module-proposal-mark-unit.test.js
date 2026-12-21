"use strict";

const { fzMark } = require( "../../scripts/module-proposal-mark.js" );

const fContext = () => ({ aModel: { vaMarker: [] }});
const fCandidate = () => ({ id: "mod-123", evidence_fingerprint: "fingerprint",
  disposition: "acted-upon", note: "reviewed", scope: "all" });
const fState = ( aRec = fCandidate()) => ({ vaOpen: [ aRec ] });
const fOptions = ( aOverride = {}) => ({ sMode: "mark", sId: "mod-123",
  sDisposition: "acted-upon", sNote: "analysis", sIntentId: "m-current",
  ...aOverride });
const fServices = ( aOverride = {}) => ({
  faMotiveStatus: () => ({ sProblem: null, bCurrent: true }),
  faScope: () => "all",
  fsHead: () => "abc123",
  fzWriteDecision: () => {},
  ...aOverride
});

// @proves s-u8z26j
// @proves s-4v1kam
// @proves s-g3z6d7
// @proves s-d149sj
// @proves s-mifvnh
// @proves s-723225
// @proves s-89eb82
/* {#ut-5c0hzv} */ test( "rejects unknown, stale, and invalid-motive marks without writing a decision", () => {
  const aCandidate = fCandidate();
  const aKnownButNotOpen = { vaOpen: [] };
  let nWrites = 0, sErr = "";
  const fRun = ( aOptions, aState ) => fzMark({
    aOptions, vaRecommendation: [ aCandidate ], aState, aContext: fContext(),
    vsIntentDir: [ "intent" ], sDirRoot: ".", fWrite: () => {},
    fWriteErr: ( s ) => { sErr += s; }, aServices: fServices({
      fzWriteDecision: () => { nWrites += 1; }
    })
  });

  expect( fRun( fOptions({ sId: "missing" }), fState())).toBe( 2 );
  expect( fRun( fOptions(), aKnownButNotOpen )).toBe( 2 );
  expect( fzMark({
    aOptions: fOptions(), vaRecommendation: [ aCandidate ], aState: fState(),
    aContext: fContext(), vsIntentDir: [ "intent" ], sDirRoot: ".",
    fWrite: () => {}, fWriteErr: ( s ) => { sErr += s; },
    aServices: fServices({ faMotiveStatus: () => ({
      sProblem: "intent motive id does not resolve", bCurrent: false
    }), fzWriteDecision: () => { nWrites += 1; } })
  })).toBe( 2 );
  expect( nWrites ).toBe( 0 );
});

// @proves s-u8z26j
// @proves s-4v1kam
// @proves s-g3z6d7
// @proves s-d149sj
// @proves s-mifvnh
// @proves s-723225
// @proves s-89eb82
/* {#ut-2nect1} */ test( "rejects a superseded or unresolved motive without changing the decision store", () => {
  const aCandidate = fCandidate();
  let nWrites = 0, sErr = "";
  const nResult = fzMark({
    aOptions: fOptions(), vaRecommendation: [ aCandidate ], aState: fState(),
    aContext: fContext(), vsIntentDir: [ "intent" ], sDirRoot: ".",
    fWrite: () => {}, fWriteErr: ( s ) => { sErr += s; },
    aServices: fServices({
      faMotiveStatus: () => ({ sProblem: null, bCurrent: false }),
      fzWriteDecision: () => { nWrites += 1; }
    })
  });
  expect( nResult ).toBe( 2 );
  expect( sErr ).toContain( "intent motive has been superseded" );
  expect( nWrites ).toBe( 0 );
});

// @proves s-u8z26j
// @proves s-4v1kam
// @proves s-g3z6d7
// @proves s-d149sj
// @proves s-mifvnh
// @proves s-723225
// @proves s-89eb82
// @proves s-vd3cy2
/* {#ut-1j5sfj} */ test( "records a current human decision and refreshes the open proposal queue", () => {
  const aCandidate = fCandidate();
  const aState = fState();
  const aWrites = [], aReports = [], aOutput = [];
  const nResult = fzMark({
    aOptions: fOptions(), vaRecommendation: [ aCandidate ], aState,
    aContext: fContext(), vsIntentDir: [ "intent" ], sDirRoot: ".",
    fWrite: ( s ) => aOutput.push( s ), fWriteErr: () => {},
    fWriteReport: ( vaOpen ) => aReports.push( vaOpen ),
    aServices: fServices({
      fzWriteDecision: ( sRoot, aRecord ) => aWrites.push({ sRoot, aRecord })
    })
  });
  expect( nResult ).toBe( 0 );
  expect( aWrites[ 0 ].aRecord ).toMatchObject({
    id: "mod-123", disposition: "acted-upon", note: "analysis",
    intent_id: "m-current", evidence_fingerprint: "fingerprint", scope: "all"
  });
  expect( aReports ).toEqual([ [] ]);
  expect( JSON.parse( aOutput[ 0 ] )).toMatchObject({
    recorded: true, recommendation_id: "mod-123", remaining_count: 0
  });

  const aDeferredWrites = [];
  const nDeferred = fzMark({
    aOptions: fOptions({ sDisposition: "defer-and-ask-later" }),
    vaRecommendation: [ aCandidate ], aState: fState(), aContext: fContext(),
    vsIntentDir: [ "intent" ], sDirRoot: ".", fWrite: () => {},
    fWriteErr: () => {},
    aServices: fServices({
      fsHead: () => "head-for-deferral",
      fzWriteDecision: ( _sRoot, aRecord ) => aDeferredWrites.push( aRecord )
    })
  });
  expect( nDeferred ).toBe( 0 );
  expect( aDeferredWrites[ 0 ]).toMatchObject({
    disposition: "defer-and-ask-later", head: "head-for-deferral"
  });

  let nWritesWithoutHead = 0, sNoHeadError = "";
  const nNoHead = fzMark({
    aOptions: fOptions({ sDisposition: "defer-and-ask-later" }),
    vaRecommendation: [ aCandidate ], aState: fState(), aContext: fContext(),
    vsIntentDir: [ "intent" ], sDirRoot: ".", fWrite: () => {},
    fWriteErr: ( s ) => { sNoHeadError += s; },
    aServices: fServices({
      fsHead: () => null,
      fzWriteDecision: () => { nWritesWithoutHead += 1; }
    })
  });
  expect( nNoHead ).toBe( 2 );
  expect( sNoHeadError ).toContain( "cannot defer because Git HEAD could not be determined" );
  expect( nWritesWithoutHead ).toBe( 0 );

  let sWriteError = "";
  const nWriteFailure = fzMark({
    aOptions: fOptions(), vaRecommendation: [ aCandidate ], aState: fState(),
    aContext: fContext(), vsIntentDir: [ "intent" ], sDirRoot: ".",
    fWrite: () => {}, fWriteErr: ( s ) => { sWriteError += s; },
    aServices: fServices({ fzWriteDecision: () => { throw new Error( "read-only" ); } })
  });
  expect( nWriteFailure ).toBe( 2 );
  expect( sWriteError ).toContain( "could not record disposition: read-only" );

  let sRefreshError = "", nPersisted = 0;
  const nRefreshFailure = fzMark({
    aOptions: fOptions(), vaRecommendation: [ aCandidate ], aState: fState(),
    aContext: fContext(), vsIntentDir: [ "intent" ], sDirRoot: ".",
    fWrite: () => {}, fWriteErr: ( s ) => { sRefreshError += s; },
    fWriteReport: () => { throw new Error( "report unavailable" ); },
    aServices: fServices({ fzWriteDecision: () => { nPersisted += 1; } })
  });
  expect( nRefreshFailure ).toBe( 2 );
  expect( nPersisted ).toBe( 1 );
  expect( sRefreshError ).toContain( "could not refresh proposal view: report unavailable" );
});
