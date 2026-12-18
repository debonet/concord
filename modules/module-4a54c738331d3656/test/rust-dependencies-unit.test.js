"use strict";

const assert = require( "assert" );
const fCreateRust = require( "../scripts/languages/rust.js" );

// @proves s-1rur3q
/* {#ut-xb8dip} */ test( "Rust dependency parser returns module references", () => {
  const aResult = fCreateRust.faDependenciesForPath(
    "// mod commented;\nmod local;\n"
  );
  assert.deepStrictEqual( aResult.vaDependency, [
    { sSpecifier: "./local", nLine: 2, sKind: "Rust mod declaration" }
  ]);
});

// @proves s-1rur3q
/* {#ut-cb1nq2} */ test( "Rust reader exposes source module references", () => {
  const fRust = fCreateRust({});
  assert.deepStrictEqual( fRust.fvaDependencies({
    sPath: "src/lib.rs", sText: "mod local;\n"
  }).vaDependency, [
    { sSpecifier: "./local", nLine: 1, sKind: "Rust mod declaration" }
  ]);
});
