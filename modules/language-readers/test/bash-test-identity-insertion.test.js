"use strict";

const { spawnSync } = require( "child_process" );
const fCreateBash = require( "../scripts/languages/bash.js" );

const aBash = fCreateBash(new Proxy({}, { get: () => () => ({}) }));

// @proves s-55ezqi
/* {#ut-0wddh4} */ test( "Bash identity insertion follows a continued first command without changing it", () => {
  const sBefore = "printf '%s\\n' \\\n  ready\nprintf 'next\\n'\n";
  const sAfter = aBash.fInsertTestIdentity(
    sBefore, { nStart: 0 }, "ut-abc123"
  );

  expect( sAfter ).toBe(
    "printf '%s\\n' \\\n  ready # {#ut-abc123}\nprintf 'next\\n'\n"
  );

  const aBefore = spawnSync( "bash", [ "-c", sBefore ], { encoding: "utf8" });
  const aAfter = spawnSync( "bash", [ "-c", sAfter ], { encoding: "utf8" });
  expect( aAfter.status ).toBe( aBefore.status );
  expect( aAfter.stdout ).toBe( aBefore.stdout );
  expect( aAfter.stderr ).toBe( aBefore.stderr );

  [
    [ "echo ready\nprintf next\n", "echo ready # {#ut-abc123}\nprintf next\n" ],
    [ "echo ready", "echo ready # {#ut-abc123}" ]
  ].forEach(([ sInput, sExpected ]) => {
    const sOutput = aBash.fInsertTestIdentity(
      sInput, { nStart: 0 }, "ut-abc123"
    );
    expect( sOutput ).toBe( sExpected );
    const aInput = spawnSync( "bash", [ "-c", sInput ], { encoding: "utf8" });
    const aOutput = spawnSync( "bash", [ "-c", sOutput ], { encoding: "utf8" });
    expect([ aOutput.status, aOutput.stdout, aOutput.stderr ]).toEqual([
      aInput.status, aInput.stdout, aInput.stderr
    ]);
  });
});
