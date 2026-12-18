// @spec specs/human-checks.md
"use strict";

const { fzCompareWorklist } = require( "../../../test/query-test-api.js" );

const faCheck = ( sPath, nLine, sDateReset, bWork = false ) => ({
  sPath,
  sDateReset,
  bWork,
  aMarker: { nLine }
});

// @proves s-97jgxt
/* {#ut-ngxr6r} */ test( "orders checks by work status, reset date, spec path, then line", () => {
  const vaCheck = [
    faCheck( "spec/z.md", 8, "2026-05-01" ),
    faCheck( "spec/a.md", 8, "2026-05-02" ),
    faCheck( "spec/z.md", 8, "2026-05-02" ),
    faCheck( "spec/a.md", 9, "2026-05-02" ),
    faCheck( "spec/a.md", 3, "2026-05-02" ),
    faCheck( "spec/a.md", 1, "2026-05-03", true )
  ];

  expect( vaCheck.sort( fzCompareWorklist )).toEqual([
    faCheck( "spec/a.md", 1, "2026-05-03", true ),
    faCheck( "spec/z.md", 8, "2026-05-01" ),
    faCheck( "spec/a.md", 3, "2026-05-02" ),
    faCheck( "spec/a.md", 8, "2026-05-02" ),
    faCheck( "spec/a.md", 9, "2026-05-02" ),
    faCheck( "spec/z.md", 8, "2026-05-02" )
  ]);
});
