"use strict";

const path = require( "path" );
const {
  fsSha1,
  fsPathWindow,
  fsPathSpawnLog,
  fsDirV8ForTest,
  fvnLineFrameForStack,
  fvaSourcePositionFrameForStack
} = require( "../scripts/spec-coverage-window.js" );

// @proves s-wnf4e0
/* {#ut-0h761t} */ test( "coverage window helpers retain source call frames and isolate per-test files", () => {
  const sPathTest = path.join( "/project", "test", "suite.test.js" );
  const sOtherTest = path.join( "/project", "test", "other.test.js" );
  const sStack = [
    "Error: test failure",
    `    at test body (${sPathTest}:17:9)`,
    `    at helper (${sOtherTest}:3:2)`,
    `    at another frame (${sPathTest}:22:4)`
  ].join( "\n" );

  expect( fvaSourcePositionFrameForStack( sStack, sPathTest )).toEqual([
    { nLine: 17, nColumn: 9 },
    { nLine: 22, nColumn: 4 }
  ]);
  expect( fvnLineFrameForStack( sStack, sPathTest )).toEqual([ 17, 22 ]);
  expect( fvaSourcePositionFrameForStack( "no frames", sPathTest )).toEqual([]);
  expect( fvnLineFrameForStack( "no frames", sPathTest )).toEqual([]);

  const sHash = fsSha1( sPathTest );
  expect( fsPathWindow( "/run", sPathTest )).toBe(
    path.join( "/run", `win-${sHash}.json` )
  );
  expect( fsPathSpawnLog( "/run", sPathTest )).toBe(
    path.join( "/run", `spawn-${sHash}.json` )
  );
  expect( fsDirV8ForTest( "/run", sPathTest )).toBe(
    path.join( "/run", "v8", sHash )
  );
  expect( fsPathWindow( "/run", sPathTest )).not.toBe(
    fsPathWindow( "/run", sOtherTest )
  );
});
