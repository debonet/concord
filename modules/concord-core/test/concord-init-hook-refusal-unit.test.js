"use strict";

const { fnReportHookRefusal } = require( "../scripts/concord-init-hook-refusal.js" );

// @proves s-rb92h1
/* {#ut-dg3gd6} */ test( "init reports the gate output when hook installation refuses", () => {
  let sOut = "";

  expect( fnReportHookRefusal(
    { status: 1, stdout: "gate refuses\n", stderr: "" },
    "/project", [ "wrote concord.json" ], ( s ) => { sOut += s; }
  )).toBe( 1 );
  expect( sOut ).toBe(
    "Concord setup files are ready in /project\n"
      + "  wrote concord.json\n"
      + "gate refuses\n"
      + "concord init: setup is incomplete; resolve the reported issue and rerun `concord init`.\n"
  );
});
