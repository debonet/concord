"use strict";

const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-8xr9d5
// @proves s-cn3oqp
// @proves s-24nin4
/* {#ut-0x2hvm} */ test( "JavaScript test-unit reader combines wrapper calls with regular calls in source order", () => {
  const vaCallRegular = [{ nStart: 9 }, { nStart: 2 }];
  const vaCallWrapped = [{ nStart: 6 }];
  const vaCallArguments = [];
  const aReader = fJavascript({
    fvaCallForRe: ( aSource, reCall, bWrapper ) => {
      vaCallArguments.push([ reCall, bWrapper ]);
      return bWrapper ? vaCallWrapped : vaCallRegular;
    }
  });
  const reWrapper = /host\s*\(/g;

  expect( aReader.fvaTestUnit({ reCallWrapper: reWrapper })).toEqual([
    { nStart: 2 }, { nStart: 6 }, { nStart: 9 }
  ]);
  expect( vaCallArguments ).toHaveLength( 2 );
  expect( vaCallArguments[ 0 ][ 1 ]).toBe( false );
  expect( vaCallArguments[ 1 ]).toEqual([ reWrapper, true ]);

  vaCallArguments.length = 0;
  expect( aReader.fvaTestUnit({ reCallWrapper: null })).toEqual([
    { nStart: 2 }, { nStart: 9 }
  ]);
  expect( vaCallArguments ).toHaveLength( 1 );
  expect( vaCallArguments[ 0 ][ 1 ]).toBe( false );
});
