"use strict";

const { fnTimedInvocation } = require( "../scripts/command-timing.js" );

// @------


// @proves s-cql1ka
// @proves s-x7yalr
// @proves s-bnd077
/* {#ut-86h2xz} */ test( "timed invocations default to one stderr report", () => {
  const fWrite = jest.spyOn( process.stderr, "write" ).mockImplementation(() => true );
  try{
    expect( fnTimedInvocation( "default-writer", () => 7 )).toBe( 7 );
    expect( fWrite ).toHaveBeenCalledTimes( 1 );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toMatch(
      /^Concord elapsed \[default-writer\]: .* \(\d+ ms\)\n$/
    );
  }
  finally{
    fWrite.mockRestore();
  }
});
