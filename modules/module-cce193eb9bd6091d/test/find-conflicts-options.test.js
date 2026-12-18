"use strict";

const assert = require( "assert" );
const { faOptions, fnDurationMs } = require( "../scripts/find-conflicts.js" );

// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
// @proves s-3qdzw2
// @proves s-5holqh
// @proves s-ij58ip
// @proves s-w3u13c
// @proves s-xno68n
// @proves s-49pthq
/* {#ut-owvbze} */ test( "find-conflicts options accept only the specified standalone modes and limits", () => {
  assert.deepStrictEqual( faOptions([ "--count" ]), {
    sMode: "count", nSince: 3600000
  });
  assert.deepStrictEqual( faOptions([ "--count", "--since", "2h" ]), {
    sMode: "count", nSince: 7200000
  });
  assert.deepStrictEqual( faOptions([ "--count", "--since", "0" ]), {
    sMode: "count", nSince: 0
  });
  assert.deepStrictEqual( faOptions([ "--nextreview" ]), {
    sNext: "new", nSince: 3600000
  });
  assert.deepStrictEqual( faOptions([ "--nextreview", "--since", "30m" ]), {
    sNext: "new", nSince: 1800000
  });
  assert.deepStrictEqual( faOptions([ "--nextopen" ]), { sNext: "open" });
  assert.deepStrictEqual( faOptions([
    "--mark", "conflict-0123456789abcdef", "resolved"
  ]), {
    aMark: { sId: "conflict-0123456789abcdef", sStatus: "resolved" }
  });

  assert.deepStrictEqual( faOptions([]), { nLimit: 100, bHuman: false });
  assert.deepStrictEqual( faOptions([ "--human" ]), {
    nLimit: 100, bHuman: true
  });
  assert.deepStrictEqual( faOptions([ "--human", "--limit", "1000" ]), {
    nLimit: 1000, bHuman: true
  });

  [
    [ "--nextopen", "--since", "1h" ],
    [ "--nextopen", "--human" ],
    [ "--count", "--human" ],
    [ "--nextreview", "--limit", "1" ],
    [ "--count", "--since", "bad" ],
    [ "--count", "--since", "999999999999d" ],
    [ "--count", "--since", "1h", "extra" ],
    [ "--mark", "conflict-0123456789abcdef" ],
    [ "--human", "--limit" ],
    [ "--human", "--limit", "0" ],
    [ "--human", "--limit", "1001" ],
    [ "--limit", "1" ],
    [ "--human", "--human" ],
    [ "--human", "--limit", "1", "--limit", "2" ],
    [ "--unknown" ]
  ].forEach(( vsArg ) => assert.strictEqual(
    faOptions( vsArg ), null, vsArg.join( " " )
  ));
});

// @proves s-49pthq
/* {#ut-nnpx1b} */ test( "since durations accept only nonnegative integer units and zero", () => {
  assert.strictEqual( fnDurationMs( "0" ), 0 );
  assert.strictEqual( fnDurationMs( "15s" ), 15000 );
  assert.strictEqual( fnDurationMs( "2m" ), 120000 );
  assert.strictEqual( fnDurationMs( "3h" ), 10800000 );
  assert.strictEqual( fnDurationMs( "2d" ), 172800000 );
  [ "", "-1h", "1.5h", "1w", "999999999999d" ].forEach(( sDuration ) => {
    assert.strictEqual( fnDurationMs( sDuration ), null );
  });
});
