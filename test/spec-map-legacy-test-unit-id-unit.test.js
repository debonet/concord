"use strict";

const { fsTestUnitId } = require( "../scripts/spec-map-index.js" );

// @proves s-27bqmr
/* {#ut-s2my3t} */ test( "legacy unit id is a stable hash of path, line range, and occurrence", () => {
  const aCall = { nFirstLine: 2, nLastLine: 4 };
  const sId = fsTestUnitId( "test/a.test.js", aCall, 0 );

  expect( sId ).toBe( "tu-dc37e882" );
  expect( fsTestUnitId( "test/a.test.js", aCall, 0 )).toBe( sId );
  expect( fsTestUnitId( "test/b.test.js", aCall, 0 )).not.toBe( sId );
  expect( fsTestUnitId( "test/a.test.js", {
    nFirstLine: 3, nLastLine: 5
  }, 0 )).not.toBe( sId );
  expect( fsTestUnitId( "test/a.test.js", aCall, 1 )).not.toBe( sId );
});
