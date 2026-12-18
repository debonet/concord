"use strict";

const fs = require( "fs" );
const childProcess = require( "child_process" );

// @spec modules/module-df1928771e9f36ba/specs/link-propose.md
// @proves s-39kb2j
// @proves s-2e67f1
// @proves s-gizegg
// @proves s-k5ttgk
// @proves s-l8ny53
// @proves s-ms5aa9
/* {#ut-zjwgdv} */ test( "fzPropose selects statements and limits candidates for each proposal mode", () => {
  const vaCandidate = Array.from({ length: 7 }, ( _, n ) => ({
    sPath: "src/candidate-" + n + ".js"
  }));
  const vaMarker = [
    { sType: "s", sId: "s-alpha1", sPath: "specs/alpha.md", nLine: 2 },
    { sType: "s", sId: "s-alpha2", sPath: "specs/alpha.md", nLine: 3 },
    { sType: "s", sId: "s-beta01", sPath: "specs/beta.md", nLine: 2 }
  ];
  const vaCall = [];
  jest.doMock( "../scripts/link-propose-proposals.js", () => ({
    fsProposals: ( reading, vaSelected, fvaShown ) => {
      const aResult = {
        vsId: vaSelected.map(( aMarker ) => aMarker.sId ),
        vavsShown: vaSelected.map(() => fvaShown( vaCandidate ))
      };
      vaCall.push( aResult );
      return JSON.stringify( aResult );
    }
  }));

  let fzPropose;
  jest.isolateModules(() => {
    ({ fzPropose } = require( "../scripts/link-propose.js" ));
  });
  jest.dontMock( "../scripts/link-propose-proposals.js" );

  const reading = {
    vsPathImpl: [],
    fsPathRel: ( sPath ) => sPath,
    aModel: { aLines: { vaNoImplementation: vaMarker }}
  };
  const fRun = ( aArgs ) => {
    let sOut = "";
    let sErr = "";
    const cExit = fzPropose( reading, aArgs, {
      fWrite: ( s ) => { sOut += s;},
      fWriteErr: ( s ) => { sErr += s;}
    });
    return { cExit, sOut, sErr };
  };
  const xWrite = jest.spyOn( fs, "writeFileSync" );
  const xSpawn = jest.spyOn( childProcess, "spawnSync" );
  try{
    expect( fRun({
      sMode: "propose", sPathSpec: null, sPath: null, nTop: null
    }).cExit ).toBe( 0 );
    expect( new Set( vaCall[ 0 ].vsId )).toEqual(
      new Set([ "s-alpha1", "s-alpha2", "s-beta01" ])
    );
    expect( vaCall[ 0 ].vavsShown.map(( va ) => va.length ))
      .toEqual([ 5, 5, 5 ]);

    expect( fRun({
      sMode: "propose", sPathSpec: "specs/beta.md", sPath: null, nTop: 2
    }).cExit ).toBe( 0 );
    expect( vaCall[ 1 ].vsId ).toEqual([ "s-beta01" ]);
    expect( vaCall[ 1 ].vavsShown[ 0 ]).toEqual( vaCandidate.slice( 0, 2 ));

    expect( fRun({
      sMode: "--file", sPathSpec: null,
      sPath: "src/candidate-6.js", nTop: null
    }).cExit ).toBe( 0 );
    expect( new Set( vaCall[ 2 ].vsId )).toEqual(
      new Set([ "s-alpha1", "s-alpha2", "s-beta01" ])
    );
    expect( vaCall[ 2 ].vavsShown ).toEqual([
      [ vaCandidate[ 6 ]], [ vaCandidate[ 6 ]], [ vaCandidate[ 6 ]]
    ]);

    expect( xWrite ).not.toHaveBeenCalled();
    expect( xSpawn ).not.toHaveBeenCalled();
  }
  finally{
    xWrite.mockRestore();
    xSpawn.mockRestore();
  }
});
