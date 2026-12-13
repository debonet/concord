"use strict";

const { faCommand } = require( "../scripts/spec-map.js" );
const { fzMain } = require( "../scripts/remap.js" );

// @proves s-15u2mc
// @proves s-hohzkb
// @proves s-w9v1c5
/* {#ut-z5kbr4} */ test( "legacy assign maps only to the remap command", () => {
  expect( faCommand([ "--assign" ])).toEqual({
    sCommand: "remap", vsForward: []
  });
  expect( faCommand([
    "--assign", "--migrate-implementation-identities"
  ])).toEqual({
    sCommand: "remap", vsForward: [ "--migrate-implementation-identities" ]
  });
  expect( faCommand([ "--assign", "unexpected" ])).toBeNull();

  const aReader = {};
  const fzAssign = jest.fn(() => 23 );
  const nExit = fzMain(
    [ "--migrate-implementation-identities" ], "/project", jest.fn(), jest.fn(),
    {
      faContextModel: () => ({ sProblem: null, reader: aReader }),
      fzAssign
    }
  );
  expect( nExit ).toBe( 23 );
  expect( fzAssign ).toHaveBeenCalledWith( aReader, expect.any( Function ), true );
});

// @proves s-kmh8lt
// @proves s-f4i8dl
// @proves s-9vv2qd
// @proves s-vn7cm1
// @proves s-4n1l8p
// @proves s-3d7p0a
// @proves s-2ijike
// @proves s-h8i6xs
/* {#ut-8lvasx} */ test( "legacy option parsing routes each supported flag to its owner", () => {
  expect( faCommand([])).toEqual({ sCommand: "diagnostics", vsForward: [] });
  expect( faCommand([ "specs/a.md" ])).toEqual({
    sCommand: "diagnostics", vsForward: [ "specs/a.md" ]
  });
  [ "--hash", "--sid", "--candidates", "--root", "--supersession",
    "--hashes", "--cross-suite", "--probes", "--interactive", "--guidance",
    "--pass", "--fail", "--unable", "--reopen", "--answers", "--worklist"
  ].forEach(( sFlag ) => {
    expect( faCommand([ sFlag ])).toEqual({
      sCommand: "query", vsForward: [ sFlag ]
    });
  });
  expect( faCommand([ "--gate" ])).toEqual({
    sCommand: "validate", vsForward: []
  });
  expect( faCommand([ "--gate", "extra" ])).toBeNull();
  expect( faCommand([ "--validate", "--allow-file-wide" ])).toEqual({
    sCommand: "validate", vsForward: [ "--allow-file-wide" ]
  });
  expect( faCommand([ "--clear-cache" ])).toEqual({
    sCommand: "clean", vsForward: []
  });
  expect( faCommand([ "--clear-cache", "--hashes" ])).toEqual({
    sCommand: "clean", vsForward: [ "--hashes" ]
  });
  expect( faCommand([ "--cache-checksum", "--hash", "s-abc123" ])).toEqual({
    sCommand: "query", vsForward: [ "--hash", "s-abc123" ]
  });
  expect( faCommand([ "--split-parts", "--help" ])).toEqual({
    sCommand: "concord-migrate", vsForward: [ "--split-parts", "--help" ]
  });
  expect( faCommand([
    "--pass", "i-example", "--note", "reviewed"
  ])).toEqual({
    sCommand: "query",
    vsForward: [ "--pass", "i-example", "--note", "reviewed" ]
  });
  expect( faCommand([ "--note", "reviewed" ])).toBeNull();
  expect( faCommand([
    "--worklist", "tmp/work.html", "--work", "src/a.js"
  ])).toEqual({
    sCommand: "query",
    vsForward: [ "--worklist", "tmp/work.html", "--work", "src/a.js" ]
  });
  expect( faCommand([ "--work", "src/a.js" ])).toBeNull();
  expect( faCommand([ "--unknown" ])).toBeNull();
});
