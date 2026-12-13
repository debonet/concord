"use strict";

const fCreate = require( "../scripts/languages/bash.js" );

// @proves s-k3nfhj
// @proves s-9fk6j3
// @proves s-g76ukd
// @proves s-k9xdwy
// @proves s-xp3ei7
/* {#it-jej41j} */ test( "Bash reader exposes path, comment, and normalization behavior", () => {
  const aReader = fCreate({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });

  expect( aReader.sName ).toBe( "bash" );
  expect( aReader.vsExtension ).toEqual([ ".sh", ".bash" ]);
  expect( aReader.fbRequiresExecutable ).toBe( true );
  expect( aReader.fbCanReadPath( "src/tool.sh", "" )).toBe( true );
  expect( aReader.fbCanReadPath( "src/tool.bash", "" )).toBe( true );
  expect( aReader.fbCanReadPath(
    "src/tool", "#!/usr/bin/env bash\necho ok\n"
  )).toBe( true );
  expect( aReader.fbCanReadPath( "src/tool", "#!/bin/sh\necho ok\n" ))
    .toBe( false );
  expect( aReader.fbCanReadPath( "src/tool", "echo ok\n" )).toBe( false );

  const sText = "printf '%s\\n' '# literal'\n# actual comment\necho done\n";
  const nLiteralHash = sText.indexOf( "# literal" );
  const nCommentHash = sText.indexOf( "# actual" );
  const aSource = aReader.faSource( sText );
  expect( aSource.sMasked[ nLiteralHash ]).toBe( "#" );
  expect( aSource.sMasked.slice( nCommentHash, nCommentHash + 15 ))
    .toBe( " ".repeat( 15 ));
  expect( aSource.asnComment.has( nCommentHash )).toBe( true );

  const aNormal = aReader.fsNormal( "src/tool.sh", sText );
  expect( aNormal.sText ).toBe( sText );
  expect( aNormal.vsClass[ nCommentHash ]).toBe( "m" );
  expect( aNormal.vsClass[ nLiteralHash ]).toBe( "l" );
});
