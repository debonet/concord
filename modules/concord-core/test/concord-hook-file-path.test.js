"use strict";

const path = require( "path" );
const { HookFile } = require( "../scripts/concord-hook.js" );

// @proves s-x1o2mo
/* {#ut-ailore} */ test( "HookFile locates pre-commit under the project's .githooks directory", () => {
  const sProjectRoot = path.join( __dirname, "../../../tmp/hook-file-root" );
  const hook = new HookFile( sProjectRoot );

  expect( hook.sPath ).toBe(
    path.join( sProjectRoot, ".githooks", "pre-commit" )
  );
});
