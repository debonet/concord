"use strict";

const fs = require( "fs" );
const path = require( "path" );
const assert = require( "assert" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @spec specs/build.md
// @proves s-jrxz5t
// @proves s-3pkw1n
/* {#ut-dfo7dr} */ test( "diagnostics reports the whole tree or only the requested spec", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-build-contract-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "alpha.md" ), [
      "# Alpha", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-alpha1 <arch} Alpha has its own report.",
      "* {#p-alpha1 >specs/missing.md} Alpha points to a missing spec.", ""
    ].join( "\n" ));
    fs.writeFileSync( path.join( sDirRoot, "specs", "beta.md" ), [
      "# Beta", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-beta01 <arch} Beta has its own report.",
      "* {#p-beta01 >specs/absent.md} Beta points to a missing spec.", ""
    ].join( "\n" ));
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sAll = "";
    assert.strictEqual(
      fzDiagnostics( [], sDirRoot, ( s ) => { sAll += s; }), 0
    );
    assert.match( sAll, /dangling targets/ );
    assert.match( sAll, /specs\/alpha\.md/ );
    assert.match( sAll, /specs\/beta\.md/ );

    let sAlpha = "";
    const cAlpha = fzDiagnostics(
      [ "specs/alpha.md" ], sDirRoot, ( s ) => { sAlpha += s; }
    );
    assert.notStrictEqual( cAlpha, 0 );
    assert.match( sAlpha, /specs\/alpha\.md/ );
    assert.doesNotMatch( sAlpha, /specs\/beta\.md/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-bnd002
// @proves s-bnd005
/* {#ut-bnd002} */ test( "diagnostics measures project-model construction phases", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-phase-contract-" )
  );
  const vsPhase = [];
  try{
    fWriteConcord( sDirRoot );
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "phase.md" ), [
      "# Phase", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-phase1 <arch} Phase contract.", ""
    ].join( "\n" ));
    fzDiagnostics( [], sDirRoot, () => {}, () => {}, {
      fRunPhase: ( sPhase, fRun ) => {
        vsPhase.push( sPhase );
        return fRun();
      }
    });
    expect( vsPhase ).toEqual(expect.arrayContaining([
      "configuration and cache setup",
      "source discovery and parsing",
      "relationship indexing",
      "analysis"
    ]));
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
