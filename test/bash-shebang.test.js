"use strict";

const assert = require( "assert" );
const fCreate = require( "../scripts/languages/bash.js" );

// @proves s-k3nfhj
// @proves s-k9xdwy
// @proves s-9fk6j3
// @proves s-g76ukd
/* {#it-xrwyme} */ test( "extensionless executable Bash files require a Bash shebang", () => {
  const aBash = fCreate({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });

  assert.strictEqual( aBash.sName, "bash" );
  assert.strictEqual( aBash.fbRequiresExecutable, true );
  assert.strictEqual( aBash.fbCanReadPath( "bin/tool.sh", "" ), true );
  assert.strictEqual(
    aBash.fbCanReadPath( "bin/tool", "#!/usr/bin/env bash\necho ready\n" ),
    true
  );
  assert.strictEqual(
    aBash.fbCanReadPath( "bin/tool", "#!/bin/bash -e\necho ready\n" ),
    true
  );
  assert.strictEqual(
    aBash.fbCanReadPath( "bin/tool", "#!/bin/sh\necho ready\n" ), false
  );
  assert.strictEqual( aBash.fbCanReadPath( "bin/tool", "echo ready\n" ), false );
  assert.strictEqual( aBash.fbCanReadPath( "bin/tool.bash", "" ), true );

  const sText = "printf '%s' '# literal'\n# actual comment\necho ok\n";
  const aSource = aBash.faSource( sText );
  assert.strictEqual( aSource.sMasked, sText.replace(
    "# actual comment", " ".repeat( "# actual comment".length )
  ));
  const aNormal = aBash.fsNormal( "bin/tool.sh", sText );
  assert.strictEqual( aNormal.sText, sText );
  assert.strictEqual( aNormal.vsClass[ sText.indexOf( "# literal" )], "l" );
  assert.strictEqual( aNormal.vsClass[ sText.indexOf( "# actual comment" )], "m" );
});
