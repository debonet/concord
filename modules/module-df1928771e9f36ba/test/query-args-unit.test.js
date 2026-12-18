"use strict";

const { fbArgsValid, fzMain } = require( "../scripts/query.js" );

// @proves s-f4i8dl
// @proves s-zge4f6
/* {#ut-7mepeo} */ test( "query accepts only supported argument shapes", () => {
  const vaValid = [
    [ "--hash", "s-aaaaaa" ], [ "--sid", "s-aaaaaa" ],
    [ "--candidates", "s-aaaaaa" ], [ "--root", "s-aaaaaa" ],
    [ "--supersession", "m-aaaaaa" ],
    [ "--hashes" ], [ "--cross-suite" ], [ "--probes" ], [ "--interactive" ],
    [ "--guidance" ], [ "--guidance", "--for", "fixer" ],
    [ "--pass", "i-aaaaaa" ], [ "--pass", "i-aaaaaa", "--note", "ok" ],
    [ "--fail", "i-aaaaaa" ], [ "--fail", "i-aaaaaa", "--note", "reason" ],
    [ "--unable", "i-aaaaaa" ], [ "--unable", "i-aaaaaa", "--note", "blocked" ],
    [ "--reopen", "i-aaaaaa" ], [ "--answers", "answers.json" ],
    [ "--worklist", "worklist.html" ],
    [ "--worklist", "worklist.html", "--work", "src/changed.js" ]
  ];
  const vaInvalid = [
    [], [ "--unknown" ], [ "--hash" ], [ "--sid", "s-aaaaaa", "extra" ],
    [ "specs/module.md" ],
    [ "--hashes", "extra" ], [ "--guidance", "fixer" ],
    [ "--guidance", "--for", "" ], [ "--guidance", "--for", "fixer", "extra" ],
    [ "--pass", "i-aaaaaa", "--note" ],
    [ "--reopen", "i-aaaaaa", "--note", "reason" ],
    [ "--answers" ], [ "--worklist" ],
    [ "--worklist", "worklist.html", "--other", "file" ]
  ];
  vaValid.forEach(( vsArg ) => expect( fbArgsValid( vsArg )).toBe( true ));
  vaInvalid.forEach(( vsArg ) => expect( fbArgsValid( vsArg )).toBe( false ));
});

// @proves s-hd60nn
// @proves s-zge4f6
/* {#ut-qv9m2a} */ test( "query rejects a positional spec path before loading project data", () => {
  const vaInvalidCommandArgs = [
    [ "specs/module.md" ],
    [ "--guidance", "fixer" ],
    [ "--guidance", "--for", "" ],
    [ "--guidance", "--for", "fixer", "extra" ],
    [ "--for", "fixer", "--guidance" ]
  ];

  vaInvalidCommandArgs.forEach(( vsArg ) => {
    const fContext = jest.fn();
    const fWrite = jest.fn();
    const fWriteErr = jest.fn();
    const cExit = fzMain(
      vsArg, "/missing/project", fWrite, fWriteErr,
      { faContextModel: fContext }
    );

    expect( cExit ).toBe( 2 );
    expect( fWrite ).not.toHaveBeenCalled();
    expect( fWriteErr ).toHaveBeenCalledWith(
      expect.stringMatching( /^usage: concord query / )
    );
    expect( fContext ).not.toHaveBeenCalled();
  });
});
