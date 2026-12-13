"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );

// @proves s-9zerrb
// @proves s-s01lim
/* {#ut-xtlr56} */ test( "diagnostics rejects options owned by other commands", () => {
  const sSource = fs.readFileSync(
    path.join( __dirname, "..", "scripts", "diagnostics.js" ), "utf8"
  );
  assert.match( sSource, /module\.exports\s*=\s*\{\s*fzMain\s*,\s*sUsage\s*\}/ );
  assert.doesNotMatch( sSource, /require\(\s*["']\.\/spec-map\.js["']\s*\)/ );

  [
    [ "--hash", "s-123456" ],
    [ "--assign" ],
    [ "--clear-cache" ],
    [ "--cache-checksum" ],
    [ "--split-parts" ],
    [ "--validate" ],
    [ "--gate" ],
    [ "--interactive" ],
    [ "--worklist" ],
    [ "specs/a.md", "specs/b.md" ]
  ].forEach(( vsArg ) => {
    let sOut = "";
    let sErr = "";
    const sDirRoot = path.join(
      __dirname, "..", "tmp", `diagnostics-args-${ process.pid }`
    );
    const cExit = fzDiagnostics(
      vsArg, sDirRoot, ( sText ) => { sOut += sText; },
      ( sText ) => { sErr += sText; }
    );

    assert.strictEqual( cExit, 2, vsArg.join( " " ));
    assert.strictEqual( sOut, "", vsArg.join( " " ));
    assert.strictEqual(
      sErr, "usage: concord diagnostics [<spec path>]\n", vsArg.join( " " )
    );
    assert.strictEqual( fs.existsSync( sDirRoot ), false, vsArg.join( " " ));
  });
});
