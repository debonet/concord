"use strict";

const fCreate = require( "../scripts/languages/bash.js" );

// @proves s-qv82la
/* {#ut-2v7s91} */ test( "extensionless Bash recognition requires a Bash shebang", () => {
  expect( fCreate.fbCanReadPath( "bin/tool.sh", "" )).toBe( true );
  expect( fCreate.fbCanReadPath( "bin/tool.bash", "" )).toBe( true );
});

// @proves s-k3nfhj
/* {#ut-5fv9xg} */ test( "extensionless Bash shebang recognition rejects other interpreters and missing text", () => {
  expect( fCreate.fbCanReadPath( "bin/tool", "#!/usr/bin/env bash\necho ok\n" ))
    .toBe( true );
  expect( fCreate.fbCanReadPath( "bin/tool", "#!/bin/bash -e\necho ok\n" ))
    .toBe( true );
  expect( fCreate.fbCanReadPath( "bin/tool", "#!/bin/sh\necho ok\n" ))
    .toBe( false );
  expect( fCreate.fbCanReadPath( "bin/tool", "echo ok\n" )).toBe( false );
  expect( fCreate.fbCanReadPath( "bin/tool", null )).toBe( false );
});
