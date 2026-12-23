// @spec specs/artifact-model.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fWriteConcord, fzCommandInProcess } = require(
  "../../../test/concord-fixture.js"
);
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );

const { fzGate } = require( "../scripts/validate.js" );

const sDirFixture = path.join(
  require("path").resolve(__dirname, "../../../test"), "..", "tmp", "surface-gate-unit-" + process.pid
);

afterEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-nktt4y
/* {#it-bc585l} */ test( "a lone derived surface does not name its parent as missing", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  fs.mkdirSync( path.join( sDirFixture, "specs" ), { recursive: true });
  fs.writeFileSync( path.join( sDirFixture, "specs", "a.md" ), [
    "# A",
    "",
    "Statement ids: complete",
    "",
    "## API",
    "",
    "* {#s-sf0000} A permission question is plain text.",
    "* {#s-sf0001 <arch surface=browser} {s-sf0000} applied to the browser.",
    ""
  ].join( "\n" ));
  expect( fzCommandInProcess(
    [ "remap" ], sDirFixture, () => {}, () => {}
  )).toBe( 0 );
  const aContext = faContextModel( sDirFixture );
  expect( aContext.sProblem ).toBeNull();
  let sOutput = "";
  const cExit = fzGate( aContext.reader, ( sText ) => { sOutput += sText; }, {
    vaModuleIssue: [], fvaRuntimeCoverageFinding: () => []
  });
  expect( cExit ).toBe( 1 );
  expect( sOutput ).not.toContain( "s-sf0000" );
  expect( sOutput ).toContain( "Gate: refused" );
});
