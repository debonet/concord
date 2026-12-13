"use strict";

const { faCommand, fzMain } = require( "../scripts/spec-map.js" );

// @spec specs/spec-map-programs.md
// @proves s-dsiqit
/* {#it-xt3zse} */ test( "legacy cache checksum clears once then forwards to the canonical command", () => {
  expect( faCommand([ "--cache-checksum", "--hash", "s-example" ])).toEqual({
    sCommand: "query", vsForward: [ "--hash", "s-example" ]
  });

  const vaSpawn = [];
  let sErr = "";
  const cExit = fzMain(
    [ "--cache-checksum", "--hash", "s-example" ], "/project",
    () => {}, ( s ) => { sErr += s; },
    {
      sBin: "/package/bin",
      spawnSync: ( ...aArgs ) => {
        vaSpawn.push( aArgs );
        return { status: 0, stdout: "", stderr: "" };
      }
    }
  );
  expect( cExit ).toBe( 0 );
  expect( vaSpawn.map(( a ) => a[ 1 ])).toEqual([
    [ "/package/bin/clean" ],
    [ "/package/bin/query", "--hash", "s-example" ]
  ]);
  expect( sErr ).toMatch( /spec-map is deprecated/ );
});

// @proves s-dsiqit
// @proves s-6j4v9q
/* {#it-mnlub5} */ test( "legacy cache checksum does not enable a checksum cache mode", () => {
  const aFlags = faCommand([ "--cache-checksum", "--assign" ]);
  expect( aFlags ).toEqual({ sCommand: "remap", vsForward: [] });
  expect( faCommand([ "--cache-checksum", "--assign" ])).toEqual({
    sCommand: "remap", vsForward: []
  });
  const fSpawn = jest.fn();
  expect( fzMain(
    [ "--cache-checksum", "--cache-checksum", "--assign" ], "/project",
    () => {}, () => {}, { spawnSync: fSpawn }
  )).toBe( 2 );
  expect( fSpawn ).not.toHaveBeenCalled();

  const vaCase = [
    [ [], "diagnostics", [] ],
    [ [ "--hash", "s-example" ], "query", [ "--hash", "s-example" ] ],
    [ [ "--validate" ], "validate", [] ],
    [ [ "--assign" ], "remap", [] ],
    [ [ "--split-parts" ], "concord-migrate", [ "--split-parts" ] ]
  ];
  vaCase.forEach(([ vsOperation, sCommand, vsForward ]) => {
    const vaRun = [];
    expect( fzMain(
      [ "--cache-checksum", ...vsOperation ], "/project", () => {}, () => {},
      {
        sBin: "/package/bin",
        spawnSync: ( ...aArgs ) => {
          vaRun.push( aArgs );
          return { status: 0, stdout: "", stderr: "" };
        }
      }
    )).toBe( 0 );
    expect( vaRun.map(( aArgs ) => aArgs[ 1 ])).toEqual([
      [ "/package/bin/clean" ],
      [ `/package/bin/${sCommand}`, ...vsForward ]
    ]);
  });
});
