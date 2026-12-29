"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faCreateLanguageRegistry } = require( "../scripts/language-registry.js" );

// @spec specs/language-registry.md
// @proves s-ff4f84
// @proves s-7debe7
/* {#ut-8z3eyc} */ test( "accepts declared extensions and executable scripts only when their reader matches", () => {
  const sRoot = fs.mkdtempSync(
    path.join( process.cwd(), "tmp", "concord-language-file-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "bin" ));
    fs.writeFileSync( path.join( sRoot, "bin", "bash-tool" ),
      "#!/usr/bin/env bash\necho ready\n" );
    fs.chmodSync( path.join( sRoot, "bin", "bash-tool" ), 0o755 );
    fs.writeFileSync( path.join( sRoot, "bin", "sh-tool" ),
      "#!/bin/sh\necho ready\n" );
    fs.chmodSync( path.join( sRoot, "bin", "sh-tool" ), 0o755 );
    fs.writeFileSync( path.join( sRoot, "bin", "not-executable" ),
      "#!/bin/bash\necho ready\n" );
    fs.chmodSync( path.join( sRoot, "bin", "not-executable" ), 0o644 );
    fs.writeFileSync( path.join( sRoot, "bin", "node-tool" ),
      "#!/usr/bin/env node\nprocess.exit( 0 );\n" );
    fs.chmodSync( path.join( sRoot, "bin", "node-tool" ), 0o755 );
    fs.mkdirSync( path.join( sRoot, "src" ));
    fs.writeFileSync( path.join( sRoot, "src", "main.py" ),
      "#!/usr/bin/env python3\nprint( 'ready' )\n" );
    fs.chmodSync( path.join( sRoot, "src", "main.py" ), 0o755 );

    const { fbFileForLanguages } = faCreateLanguageRegistry(() => ({}));

    expect( fbFileForLanguages( "src/main.js", [ "javascript" ], sRoot ))
      .toBe( true );
    expect( fbFileForLanguages( "src/main.py", [ "python" ], sRoot ))
      .toBe( true );
    expect( fbFileForLanguages( "src/main.py", [ "javascript" ], sRoot ))
      .toBe( false );
    expect( fbFileForLanguages( "bin/bash-tool", [ "bash" ], sRoot ))
      .toBe( true );
    expect( fbFileForLanguages( "bin/sh-tool", [ "bash" ], sRoot ))
      .toBe( false );
    expect( fbFileForLanguages( "bin/not-executable", [ "bash" ], sRoot ))
      .toBe( false );
    expect( fbFileForLanguages( "bin/node-tool", [ "javascript" ], sRoot ))
      .toBe( true );
    expect( fbFileForLanguages( "bin/missing", [ "bash" ], sRoot ))
      .toBe( false );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
