"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  sDirFixture, faRun, fWriteRefusing, vsTreeFile, fsWithTestIds,
  vsTestReporting
} = require( "./gate-unit-fixture.js" );

// @proves s-eltyao
/* {#ut-8udpz7} */ test( "it writes nothing, and reads the tree as it stands on disk when it runs", () => {
  fWriteRefusing();
  const vsBefore = vsTreeFile();
  const aRunBefore = faRun([ "validate" ]);
  expect( vsTreeFile()).toEqual( vsBefore );
  expect( aRunBefore.sStdout ).toContain( "(9) " );
  fs.writeFileSync(
    path.join( sDirFixture, "test", "t.test.js" ),
    fsWithTestIds( "test/t.test.js", vsTestReporting.join( "\n" ))
  );
  const aRunAfter = faRun([ "validate" ]);
  expect( aRunAfter.sStdout ).not.toContain( "(9) " );
  expect( aRunAfter.sStdout ).not.toContain( "s-zzz999" );
  expect( aRunAfter.sStdout ).toContain( "Gate: refused, 8 entries\n" );
});

// @proves s-uffk6s
/* {#ut-8zey5c} */ test.each([
  [[ "validate", "specs/a.md" ]],
  [[ "specs/a.md", "validate" ]],
  [[ "validate", "--hashes" ]],
  [[ "validate", "validate" ]]
])( "%j maps nothing, prints its usage line and exits 2", ( vsArg ) => {
  fWriteRefusing();
  const vsBefore = vsTreeFile();
  const aRun = faRun( vsArg );
  expect( aRun.cExit ).toBe( 2 );
  expect( aRun.sStdout ).toBe( "" );
  expect( aRun.sStderr ).toMatch( /^usage: concord (?:diagnostics|validate)/ );
  expect( vsTreeFile()).toEqual( vsBefore );
});
