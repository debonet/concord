"use strict";

const childProcess = require( "child_process" );
const fs = require( "fs" );

// @spec modules/module-df1928771e9f36ba/specs/link-propose.md
// @proves s-wr76ai
// @proves s-ffxkxt
// @proves s-h6zcx6
// @proves s-n1ht3r
// @proves s-k5ttgk
/* {#ut-qw3got} */ test( "evaluation ranks every implementing file, filters by spec and reports totals without side effects", () => {
  const aCandidateForId = {
    "s-alpha": [
      "src/a.js", "src/other-b.js", "src/other-c.js", "src/other-d.js",
      "src/other-e.js", "src/other-f.js", "src/z.js"
    ].map(( sPath ) => ({ sPath })),
    "s-beta": [ { sPath: "src/m.js" }],
    "s-gamma": []
  };
  jest.doMock( "../scripts/link-propose-evidence.js", () => {
    const aActual = jest.requireActual(
      "../scripts/link-propose-evidence.js"
    );
    return {
      ...aActual,
      Proposer: class UnitProposer {
        fIndexTerms( vaMarker ){
          this.vaMarker = vaMarker;
        }
        fvaCandidate( aMarker, bOwnAbsent ){
          expect( bOwnAbsent ).toBe( true );
          return aCandidateForId[ aMarker.sId ] || [];
        }
      }
    };
  });

  let fsEvaluation;
  jest.isolateModules(() => {
    ({ fsEvaluation } = require( "../scripts/link-propose.js" ));
  });
  jest.dontMock( "../scripts/link-propose-evidence.js" );

  const aWrite = jest.spyOn( fs, "writeFileSync" );
  const aSpawn = jest.spyOn( childProcess, "spawnSync" );
  const reading = {
    aModel: {
      vaMarker: [
        { sType: "s", sId: "s-gamma", sPath: "specs/c.md", nLine: 3 },
        { sType: "s", sId: "s-alpha", sPath: "specs/a.md", nLine: 2 },
        { sType: "s", sId: "s-beta", sPath: "specs/b.md", nLine: 4 },
        { sType: "d", sId: "d-term1", sPath: "specs/a.md", nLine: 1 },
        { sType: "s", sId: "s-no-file", sPath: "specs/a.md", nLine: 5 }
      ],
      aLines: {
        vaImplements: [
          { sId: "s-alpha", sPath: "src/z.js" },
          { sId: "s-beta", sPath: "src/m.js" },
          { sId: "s-alpha", sPath: "src/a.js" },
          { sId: "s-gamma", sPath: "src/missed.js" }
        ]
      }
    },
    fEvidence: () => ({})
  };

  try{
    expect( fsEvaluation( reading, null )).toBe([
      "s-alpha  src/a.js 1  src/z.js 7",
      "s-beta  src/m.js 1",
      "s-gamma  src/missed.js missed",
      "Evaluated: 3 statements",
      "Top 1: 1 (33.3%)",
      "Top 3: 1 (33.3%)",
      "Top 5: 1 (33.3%)",
      "Missed: 1 (33.3%)",
      ""
    ].join( "\n" ));
    expect( fsEvaluation( reading, "specs/b.md" )).toBe([
      "s-beta  src/m.js 1",
      "Evaluated: 1 statements",
      "Top 1: 1 (100.0%)",
      "Top 3: 1 (100.0%)",
      "Top 5: 1 (100.0%)",
      "Missed: 0 (0.0%)",
      ""
    ].join( "\n" ));
    expect( aWrite ).not.toHaveBeenCalled();
    expect( aSpawn ).not.toHaveBeenCalled();
  }
  finally{
    aWrite.mockRestore();
    aSpawn.mockRestore();
  }
});
