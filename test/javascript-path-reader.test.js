"use strict";

const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-wthfms
// @proves s-tgl5ly
/* {#ut-uku2yw} */ test( "JavaScript reader accepts supported suffixes and extensionless Node shebangs", () => {
  [ ".js", ".mjs", ".cjs", ".jsx" ].forEach(( sExtension ) => {
    expect( fJavaScript.fbCanReadPath( "src/file" + sExtension )).toBe( true );
  });

  expect( fJavaScript.fbCanReadPath(
    "bin/concord", "#!/usr/bin/env node\nconsole.log( 1 );"
  )).toBe( true );

  [
    [ "src/file.ts", "#!/usr/bin/env node\n" ],
    [ "src/file", "#!/bin/sh\n" ],
    [ "src/file", "#!/usr/bin/env nodejs\n" ],
    [ "src/file.txt", "#!/usr/bin/env node\n" ],
    [ "src/file", "" ]
  ].forEach(([ sPath, sText ]) => {
    expect( fJavaScript.fbCanReadPath( sPath, sText )).toBe( false );
  });
});
