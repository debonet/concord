"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const fCreateJavaScript = require( "../scripts/languages/javascript.js" );
const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const fCreateHtml = require( "../scripts/languages/html.js" );
const { faCreateLanguageRegistry } = require( "../scripts/language-registry.js" );

// @proves s-ff4f84
/* {#ut-q9x1za} */ test( "returns false when executable-mode lookup fails after reading a shebang file", () => {
  const sRoot = fs.mkdtempSync( path.join( process.cwd(), "tmp", "concord-stat-failure-" ));
  const sFile = path.join( sRoot, "tool" );
  const fStatSync = fs.statSync;
  try{
    fs.writeFileSync( sFile, "#!/usr/bin/env bash\necho ready\n" );
    fs.chmodSync( sFile, 0o755 );
    const { fbFileForLanguages } = faCreateLanguageRegistry({});
    fs.statSync = ( sPath, ...vaArgs ) => {
      if( sPath === sFile ){ throw new Error( "simulated stat failure" ); }
      return fStatSync( sPath, ...vaArgs );
    };
    expect( fbFileForLanguages( "tool", [ "bash" ], sRoot )).toBe( false );
  }
  finally{
    fs.statSync = fStatSync;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-g6sic0
/* {#ut-q9x1zc} */ test( "reads HTML dependency attributes with unquoted values", () => {
  const aResult = fCreateHtml({}).fvaDependencies({
    sPath: "index.html", sText: "<script src=app.js></script>\n<link rel=stylesheet href=site.css>"
  });
  expect( aResult.vaDependency ).toEqual([
    { sSpecifier: "app.js", nLine: 1, sKind: "HTML script src" },
    { sSpecifier: "site.css", nLine: 2, sKind: "HTML stylesheet href" }
  ]);
});

// @proves s-0fwl0f
/* {#ut-q9x1zd} */ test( "extracts dynamic import string dependencies", () => {
  const aResult = fCreateJavaScript.faDependenciesForPath(
    'const loaded = import("./lazy.js");', "src/main.js"
  );
  expect( aResult.vaDependency ).toEqual([
    { sSpecifier: "./lazy.js", nLine: 1, sKind: "dynamic import" }
  ]);
  expect( aResult.vaUnexamined ).toEqual([]);
});

// @proves s-v87gpm
/* {#ut-q9x1ze} */ test( "advances past earlier comments and ignores inline block directives", () => {
  const aReader = fCreateJavaScript({
    fsPosix: ( sPath ) => sPath,
    fvaMisplacedForFile: () => [],
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\$\$\$CONCORD\$\$\$ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/, reTestedByLine: /^\s*\$\$\$CONCORD\$\$\$ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\$\$\$CONCORD\$\$\$ @checks [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reChecksLoose: /@checks\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/
  });
  const sText = "/* earlier block\ncontinued */\n"
    + "const value = 1; /* @implements s-inline@1234567 */\n"
    + "// @implements s-valid1@1234567\n";
  const vaReferences = aReader.fvaCodeReference({ sPath: "src/main.js", sText });
  expect( vaReferences.map(( aReference ) => aReference.sTarget )).toEqual([ "s-valid1" ]);
});

// @proves s-r1w009
/* {#ut-q9x1zf} */ test( "reports malformed TypeScript dependency input without throwing", () => {
  const aResult = fCreateTypeScript.faDependenciesForPath( "const = ;", "src/broken.ts" );
  expect( aResult.bParsed ).toBe( false );
  expect( aResult.vaDependency ).toEqual([]);
  expect( aResult.vaUnexamined ).toEqual([
    { nLine: 1, sReason: "could not parse src/broken.ts" }
  ]);
});
