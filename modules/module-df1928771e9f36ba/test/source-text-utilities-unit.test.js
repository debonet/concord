"use strict";

const { fvnLineStart, fnLineAt } = require(
  "../scripts/source-text-utilities.js"
);

// @proves s-0d5vk9
/* {#ut-vn7m4c} */ test( "line offsets include each line and its newline", () => {
  expect( fvnLineStart([ "a", "bc" ])).toEqual([ 0, 2, 5 ]);
  expect( fvnLineStart([ "", "x", "" ])).toEqual([ 0, 1, 3, 4 ]);
  expect( fvnLineStart([])).toEqual([ 0 ]);
});

// @proves s-0d5vk9
/* {#ut-a8p2ks} */ test( "maps offsets to the zero-based line containing them", () => {
  const vnLineStart = [ 0, 2, 5 ];

  expect( fnLineAt( vnLineStart, -1 )).toBe( 0 );
  expect( fnLineAt( vnLineStart, 0 )).toBe( 0 );
  expect( fnLineAt( vnLineStart, 1 )).toBe( 0 );
  expect( fnLineAt( vnLineStart, 2 )).toBe( 1 );
  expect( fnLineAt( vnLineStart, 4 )).toBe( 1 );
  expect( fnLineAt( vnLineStart, 5 )).toBe( 2 );
  expect( fnLineAt([ 0 ], 100 )).toBe( 0 );
});
