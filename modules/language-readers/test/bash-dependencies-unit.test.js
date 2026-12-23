"use strict";

const assert = require( "assert" );
const aBash = require( "../scripts/languages/bash.js" );

// @proves s-s58i23
// @proves s-ux7w2m
/* {#ut-jazs5j} */ test( "Bash dependency reading separates static and dynamic source paths", () => {
  const aRead = aBash.faDependenciesForPath(
    "# source ./commented.sh\n"
      + "source './quoted.sh'\n"
      + ". ./plain.sh\n"
      + "source \"$DYNAMIC_PATH\"\n"
      + "source `resolve_path`\n",
    "src/main.sh"
  );

  assert.deepStrictEqual( aRead, {
    bParsed: true,
    vaDependency: [
      { sSpecifier: "./quoted.sh", nLine: 2, sKind: "Bash source" },
      { sSpecifier: "./plain.sh", nLine: 3, sKind: "Bash source" }
    ],
    vaUnexamined: [
      { nLine: 4, sReason: "Bash source path is dynamic" },
      { nLine: 5, sReason: "Bash source path is dynamic" }
    ]
  });
});

// @proves s-s58i23
/* {#ut-420pr2} */ test( "Bash reader exposes source candidates for a file", () => {
  const fBash = require( "../scripts/languages/bash.js" )({
    fsCodeNormal: ( sText ) => sText
  });
  assert.deepStrictEqual( fBash.fvaDependencies({
    sPath: "src/main.sh", sText: "source './local.sh'\n"
  }).vaDependency, [
    { sSpecifier: "./local.sh", nLine: 1, sKind: "Bash source" }
  ]);
});

// @proves s-r98w2a
/* {#ut-q7c4vd} */ test( "Bash dependency reading ignores command-like text in quoted literals", () => {
  const aRead = aBash.faDependenciesForPath(
    'printf "%s" "; source ./string.sh"\n'
      + 'source "$VAR/file.sh"\n',
    "src/main.sh"
  );

  assert.deepStrictEqual( aRead, {
    bParsed: true,
    vaDependency: [],
    vaUnexamined: [
      { nLine: 2, sReason: "Bash source path is dynamic" }
    ]
  });
});
