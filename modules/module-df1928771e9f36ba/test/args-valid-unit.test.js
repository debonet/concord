"use strict";

const { fbArgsValid } = require( "../scripts/query.js" );

// @proves s-f4i8dl
// @proves s-zge4f6
/* {#ut-7whwg4} */ test( "query accepts only its documented argument shapes", () => {
  const vaCase = [
    [[ "--hash", "s-example" ], true],
    [[ "--sid", "s-example" ], true],
    [[ "--root", "m-example" ], true],
    [[ "--supersession", "m-example" ], true],
    [[ "--hashes" ], true],
    [[ "--interactive" ], true],
    [[ "--guidance", "--for", "fixer" ], true],
    [[ "--pass", "i-example" ], true],
    [[ "--worklist", "tmp/work.html", "--work", "src/a.js" ], true],
    [[ "--hash" ], false],
    [[ "--hash", "s-example", "extra" ], false],
    [[ "--interactive", "extra" ], false],
    [[ "--guidance", "fixer" ], false],
    [[ "--reopen", "i-example", "--note", "reason" ], false],
    [[ "--assign" ], false],
    [[ "--split-parts" ], false]
  ];
  vaCase.forEach(([ vsArg, bExpected ]) => {
    expect( fbArgsValid( vsArg )).toBe( bExpected );
  });
});
