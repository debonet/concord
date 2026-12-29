"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/validate.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirTemp = path.join( __dirname, "..", "tmp" );
const sRoot = path.join( sDirTemp, `concord-gate-${process.pid}` );
const fWrite = ( sPath, sText ) => {
  const sFull = path.join( sRoot, sPath );
  fs.mkdirSync( path.dirname( sFull ), { recursive: true });
  fs.writeFileSync( sFull, sText );
};
const faRun = ( vsArg = [], aDeps = {}) => {
  let sOut = "", sErr = "";
  const cExit = fzMain( vsArg, sRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }, aDeps
  );
  return { cExit, sOut, sErr };
};

beforeEach(() => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
  fWriteConcord( sRoot );
  fWrite( "specs/gate.md", [
    "# Gate", "", "Statement ids: open", "", "## Contract", "",
    "* {#s-gate01 <arch} Gate checks must be complete.", ""
  ].join( "\n" ));
});

// @proves s-bnd002
// @proves s-bnd005
/* {#ut-bnd003} */ test( "validate measures project-model construction phases", () => {
  const vsPhase = [];
  faRun([], {
    fRunPhase: ( sPhase, fRun ) => {
      vsPhase.push( sPhase );
      return fRun();
    }
  });
  expect( vsPhase ).toEqual(expect.arrayContaining([
    "configuration and cache setup",
    "source discovery and parsing",
    "relationship indexing",
    "analysis",
    "validation"
  ]));
});

afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec modules/concord-core/specs/validation-policy.md
// @proves s-6e627b
// @proves s-b4ace0
// @proves s-047d34
// @proves s-4b757c
// @proves s-3f32d1
// @proves s-742401
// @proves s-4z8c1p
// @proves s-d37738
// @proves s-4z8c1q
// @proves s-c86db3
// @proves s-c05bac
// @proves s-6bd66f
// @proves s-0efd39
// @proves s-bnd006
// @proves s-211529
// @proves s-4b757c
/* {#ut-vldg01} */ test( "validate refuses unconfigured and incomplete projects and rejects bypass flags", () => {
  const aRun = faRun();
  expect( aRun.cExit ).toBe( 1 );
  expect( aRun.sOut ).toContain( "specification is incomplete" );
  expect( aRun.sOut ).toContain( "implicit whole-project module" );
  expect( aRun.sOut ).toContain( "project declares no runtime coverage" );
  expect( aRun.sOut ).toMatch( /Gate: refused, \d+ entries\n$/ );
  expect( faRun([ "--allow-file-wide" ]).cExit ).toBe( 2 );
  expect( faRun([ "--allow-uncovered-code" ]).cExit ).toBe( 2 );
});
