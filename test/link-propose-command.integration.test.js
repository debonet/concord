"use strict";

const path = require( "path" );
const { Proposer } = require( "../scripts/link-propose-evidence.js" );
const { fzPropose } = require( "../scripts/link-propose.js" );

// @proves s-39kb2j
// @proves s-fchiq4
// @proves s-gizegg
// @proves s-k5ttgk
// @proves s-l8ny53
// @proves s-ms5aa9
// @proves s-tlgm8e
// @proves s-48f05a
/* {#it-w3roa5} */ test( "fzPropose filters unlinked statements and limits candidate output", () => {
  const vaMarker = [
    { sId: "s-first1", sHash: "1111111", sPath: "specs/one.md", nLine: 4,
      sText: "first", sType: "s" },
    { sId: "s-second", sHash: "2222222", sPath: "specs/two.md", nLine: 8,
      sText: "second", sType: "s" }
  ];
  const vaCandidate = Array.from({ length: 7 }, ( _, n ) => ({
    sPath: "src/candidate-" + n + ".js",
    rScore: 0.9 - n / 10,
    vsEvidence: [ "names=term" ]
  }));
  const aModel = {
    aRootRefs: { vaList: [], vaInclusion: [] },
    vaMarker: [], vaCallTest: [], vaSpecParsed: [],
    aLines: {
      vaNoImplementation: vaMarker,
      vaImplements: [], vaCodeRef: [], asMarkerSatisfiedOwn: new Set()
    }
  };
  const reading = {
    aModel,
    vsPathImpl: [ "src/candidate-0.js", "src/has space.js" ],
    fsPathRel: ( sPath ) => path.posix.normalize( sPath ),
    faMeasurement: () => null,
    fEvidence: () => ({})
  };
  const xIndex = jest.spyOn( Proposer.prototype, "fIndexTerms" )
    .mockImplementation(() => {});
  const xCandidate = jest.spyOn( Proposer.prototype, "fvaCandidate" )
    .mockImplementation(() => vaCandidate);
  const xUntested = jest.spyOn( Proposer.prototype, "fbUntested" )
    .mockReturnValue( false );
  try{
    const fRun = ( aArgs ) => {
      const aOut = { sOut: "", vsErr: [] };
      const z = fzPropose( reading, aArgs, {
        fWrite: ( s ) => { aOut.sOut += s;},
        fWriteErr: ( s ) => aOut.vsErr.push( s )
      });
      return { ...aOut, z };
    };
    const aDefault = fRun({ sMode: "propose", sPathSpec: null, sPath: null,
      nTop: null });
    expect(aDefault.z).toBe( 0 );
    expect(aDefault.sOut.match( /^\? s-first1 hash=1111111 /gm )).toHaveLength( 5 );
    expect(aDefault.sOut.match( /^\? s-second hash=2222222 /gm )).toHaveLength( 5 );
    expect(aDefault.vsErr).toEqual([
      "link-propose: src/has space.js is never proposed: its path holds whitespace\n"
    ]);

    const aLimited = fRun({ sMode: "propose", sPathSpec: "specs/two.md",
      sPath: null, nTop: 2 });
    expect(aLimited.sOut).not.toContain( "s-first1 hash=" );
    expect(aLimited.sOut.match( /^\? s-second hash=2222222 /gm )).toHaveLength( 2 );

    const aFile = fRun({ sMode: "--file", sPathSpec: null,
      sPath: "src/candidate-6.js", nTop: 1 });
    expect(aFile.sOut.match( /^\? s-first1 hash=1111111 /gm )).toHaveLength( 1 );
    expect(aFile.sOut.match( /^\? s-second hash=2222222 /gm )).toHaveLength( 1 );
    expect(aFile.sOut).toContain( "src/candidate-6.js" );
    expect(aFile.sOut).not.toContain( "src/candidate-0.js" );
  } finally{
    xIndex.mockRestore();
    xCandidate.mockRestore();
    xUntested.mockRestore();
  }
});
