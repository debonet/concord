"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/query.js" );

const aReader = { sPath: "project" };
const aDeps = {
  faContextModel: () => ({ sProblem: null, reader: aReader }),
  fzQuery: jest.fn(() => 7),
  fzList: jest.fn(() => 8),
  fzRecord: jest.fn(() => 9),
  fzAnswers: jest.fn(() => 10),
  fzWorklist: jest.fn(() => 11),
  fzArch: jest.fn(() => 12)
};

// @proves s-p0iqya
// @proves s-f4i8dl
/* {#ut-i3xvmr} */ test( "query sends targeted lookups to its query operation", () => {
  const nExit = fzMain(
    [ "--hash", "s-aaaaaa" ], "/project", () => {}, () => {}, aDeps
  );
  assert.strictEqual( nExit, 7 );
  expect( aDeps.fzQuery ).toHaveBeenCalledWith(
    aReader, [ "--hash", "s-aaaaaa" ], expect.any( Function ), expect.any( Function )
  );
  expect( aDeps.fzQuery ).toHaveBeenCalledTimes( 1 );
});

// @proves s-9xh4or
// @proves s-yajaf7
// @proves s-hbugc9
// @proves s-futppm
/* {#ut-du92jf} */ test( "query routes guidance and list forms to their own operations", () => {
  expect( fzMain(
    [ "--guidance", "--for", "fixer" ], "/project", () => {}, () => {}, aDeps
  )).toBe( 8 );
  expect( aDeps.fzList ).toHaveBeenLastCalledWith(
    aReader, [ "--guidance", "--for", "fixer" ], expect.any( Function )
  );
  expect( fzMain(
    [ "--interactive" ], "/project", () => {}, () => {}, aDeps
  )).toBe( 8 );
  expect( aDeps.fzList ).toHaveBeenCalledWith(
    aReader, [ "--interactive" ], expect.any( Function )
  );
  expect( fzMain(
    [ "--pass", "i-check1" ], "/project", () => {}, () => {}, aDeps
  )).toBe( 9 );
  expect( aDeps.fzRecord ).toHaveBeenCalledWith(
    aReader, [ "--pass", "i-check1" ], expect.any( Function )
  );
  expect( fzMain(
    [ "--worklist", "tmp/checks.html" ], "/project", () => {}, () => {}, aDeps
  )).toBe( 11 );
  expect( aDeps.fzWorklist ).toHaveBeenCalledWith(
    aReader, [ "--worklist", "tmp/checks.html" ], expect.any( Function ),
    expect.any( Function )
  );
  expect( fzMain(
    [ "--answers", "tmp/answers.json" ], "/project", () => {}, () => {}, aDeps
  )).toBe( 10 );
  expect( aDeps.fzAnswers ).toHaveBeenCalledWith(
    aReader, "tmp/answers.json", expect.any( Function ), expect.any( Function )
  );
});

// @proves s-mv1cre
/* {#ut-q610zp} */ test( "query rejects malformed forms before loading project data", () => {
  let sErr = "";
  const faContext = jest.fn();
  const cExit = fzMain(
    [ "--assign" ], "/project", () => {}, ( s ) => { sErr += s; },
    { faContextModel: faContext }
  );
  assert.strictEqual( cExit, 2 );
  assert.match( sErr, /^usage: concord query/ );
  expect( faContext ).not.toHaveBeenCalled();

  sErr = "";
  assert.strictEqual( fzMain(
    [ "--hash", "s-aaaaaa", "extra" ], "/project", () => {},
    ( s ) => { sErr += s; }, { faContextModel: faContext }
  ), 2 );
  assert.match( sErr, /^usage: concord query/ );
  expect( faContext ).not.toHaveBeenCalled();
});

// @proves s-bj7aw1
/* {#ut-1r6ms1} */ test( "query help prints usage without reading the index", () => {
  let sOut = "";
  let sErr = "";
  const nExit = fzMain(
    [ "--help" ], "/project", ( s ) => { sOut += s; },
    ( s ) => { sErr += s; },
    { faContextModel: () => { throw new Error( "help must not read project" ); } }
  );
  assert.strictEqual( nExit, 0 );
  assert.match( sOut, /^usage: concord query / );
  assert.strictEqual( sErr, "" );
});
