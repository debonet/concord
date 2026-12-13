"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/spec-map.js" );

// @spec specs/spec-map-programs.md
// @proves s-5d4w2n
// @proves s-8e2r6m
/* {#ut-fa871r} */ test( "deprecated spec-map help prints its transition usage", () => {
  let sOut = "";
  let sErr = "";
  const nExit = fzMain(
    [ "--help" ], "/project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  );

  assert.strictEqual( nExit, 0 );
  assert.match( sOut, /^usage: concord spec-map / );
  assert.match( sErr, /spec-map is deprecated/ );
  assert.strictEqual( sErr.match( /spec-map is deprecated/g ).length, 1 );
});

// @proves s-nlzrlr
// @proves s-x0wx02
/* {#ut-6n2yei} */ test( "deprecated spec-map --gate maps to the full validate command", () => {
  let sErr = "";
  fzMain(
    [ "--gate" ], "/project", () => {},
    ( s ) => { sErr += s; },
    {
      sBin: "/package/bin",
      spawnSync: ( sNode, vsArgs ) => {
        expect( vsArgs ).toEqual([ "/package/bin/validate" ]);
        return { status: 0, stdout: "Gate: pass\n", stderr: "" };
      }
    }
  );

  assert.match( sErr, /warning: spec-map is deprecated; use diagnostics/ );
});
