"use strict";

const assert = require( "assert" );
const path = require( "path" );
const { fzMain } = require( "../scripts/query.js" );

// @spec specs/concord-process.md
// @proves s-p0iqya@b90052d
// @proves s-lv9sfv@dee2a71
// @proves s-futppm@e53942d
/* {#t-q610zp} */ test( "query forwards supported forms and rejects malformed arguments", () => {
  let vaForward = null;
  const fzMap = ( ...aArgs ) => { vaForward = aArgs[ 0 ]; return 7; };
  let sErr = "";
  [
    [ "--hash", "s-aaaaaa" ], [ "--sid", "s-aaaaaa" ],
    [ "--candidates", "s-aaaaaa" ], [ "--root", "s-aaaaaa" ],
    [ "--supersession", "m-aaaaaa" ],
    [ "--hashes" ], [ "--cross-suite" ], [ "--probes" ],
    [ "--interactive" ], [ "--guidance" ],
    [ "--guidance", "--for", "fixer" ],
    [ "--pass", "i-aaaaaa" ], [ "--pass", "i-aaaaaa", "--note", "ok" ],
    [ "--fail", "i-aaaaaa" ], [ "--unable", "i-aaaaaa" ],
    [ "--reopen", "i-aaaaaa" ], [ "--answers", "answers.json" ],
    [ "--worklist", "worklist.html" ],
    [ "--worklist", "worklist.html", "--work", "src/changed.js" ]
  ].forEach(( vsArg ) => {
    vaForward = null;
    assert.strictEqual( fzMain(
      vsArg, "/project", () => {}, ( s ) => { sErr += s; },
      { fzSpecMap: fzMap }
    ), 7 );
    assert.deepStrictEqual( vaForward, vsArg );
  });

  assert.strictEqual( sErr, "" );

  vaForward = null;
  assert.strictEqual( fzMain(
    [ "--assign" ], "/project", () => {}, ( s ) => { sErr += s; },
    { fzSpecMap: fzMap }
  ), 2 );
  assert.strictEqual( vaForward, null );
  assert.match( sErr, /usage: concord query/ );

  [
    [ "--hash" ], [ "--sid", "s-aaaaaa", "extra" ],
    [ "--hashes", "extra" ], [ "--guidance", "fixer" ],
    [ "--guidance", "--for", "" ], [ "--pass", "i-aaaaaa", "--note" ],
    [ "--reopen", "i-aaaaaa", "--note", "reason" ], [ "--answers" ],
    [ "--worklist" ], [ "--worklist", "worklist.html", "--other", "file" ]
  ].forEach(( vsArg ) => {
    vaForward = null;
    let sInvalidErr = "";
    assert.strictEqual( fzMain(
      vsArg, "/project", () => {}, ( s ) => { sInvalidErr += s; },
      { fzSpecMap: fzMap }
    ), 2 );
    assert.strictEqual( vaForward, null );
    assert.match( sInvalidErr, /usage: concord query/ );
  });

  let sOut = "";
  let sDefaultErr = "";
  const nDefault = fzMain(
    [ "--hash", "s-p0iqya" ], path.join( __dirname, ".." ),
    ( s ) => { sOut += s; }, ( s ) => { sDefaultErr += s; }
  );
  assert.strictEqual( nDefault, 0 );
  assert.strictEqual( sOut.trim(), "b90052d" );
  assert.strictEqual( sDefaultErr, "" );
});

// @proves s-bj7aw1@111f761
/* {#t-1r6ms1} */ test( "query help prints usage without forwarding a query", () => {
  let sOut = "";
  let sErr = "";
  const nExit = fzMain(
    [ "--help" ], "/project", ( s ) => { sOut += s; },
    ( s ) => { sErr += s; },
    { fzSpecMap: () => { throw new Error( "help must not query the map" ); } }
  );
  assert.strictEqual( nExit, 0 );
  assert.match( sOut, /^usage: concord query / );
  assert.strictEqual( sErr, "" );
});
