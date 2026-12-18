"use strict";

const { fbHasUnattributedSourceDelta } = require(
  "../scripts/spec-coverage-unattributed-source.js"
);

// @proves s-ztq1ar
/* {#ut-w5ux4k} */ test.each([
  [ "coverage recorder",
    String.raw`C:\repo\scripts\spec-coverage-window.js`, false ],
  [ "window tracker",
    "/repo/scripts/spec-coverage-window-tracker.js", false ],
  [ "test tree", "/repo/test/support.js", false ],
  [ "application source", "/repo/src/application.js", true ]
])(
  "source-delta detection ignores the %s and flags application code",
  ( _sKind, sPath, bExpected ) => {
    expect( fbHasUnattributedSourceDelta({ [ sPath ]: [ 0, 1 ] }))
      .toBe( bExpected );
  }
);
