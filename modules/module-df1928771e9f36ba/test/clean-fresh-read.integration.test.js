"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { sPathConcord, fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", `concord-clean-fresh-read-${process.pid}`
);

const faRun = ( vsArg ) => spawnSync( process.execPath, [ sPathConcord, ...vsArg ], {
  cwd: sDirFixture,
  encoding: "utf8"
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @spec specs/command-architecture.md
// @proves s-etnggy
// @proves s-itrb42
// @proves s-55c4ab
// @proves s-b80636
/* {#it-7l2qvc} */ test( "clean forces a canonical query to reread a same-size same-mtime edit", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  const sPathSpec = path.join( sDirFixture, "specs", "cache-freshness.md" );
  fs.mkdirSync( path.dirname( sPathSpec ), { recursive: true });
  const sBefore = "# Cache\n\n## Observable Behaviour\n\n* {#s-cac001} The color is blue.\n";
  const sAfter = sBefore.replace( "blue", "gold" );
  fs.writeFileSync( sPathSpec, sBefore );
  const date = new Date( "2020-01-01T00:00:00.000Z" );
  fs.utimesSync( sPathSpec, date, date );

  const aFirst = faRun([ "query", "--sid", "s-cac001" ]);
  expect( aFirst.status ).toBe( 0 );
  expect( aFirst.stdout ).toContain( "blue" );

  fs.writeFileSync( sPathSpec, sAfter );
  fs.utimesSync( sPathSpec, date, date );
  const aCached = faRun([ "query", "--sid", "s-cac001" ]);
  expect( aCached.status ).toBe( 0 );
  expect( aCached.stdout ).toContain( "blue" );
  expect( aCached.stdout ).not.toContain( "gold" );

  const aClean = faRun([ "clean" ]);
  expect( aClean.status ).toBe( 0 );
  expect( aClean.stdout ).toBe( "concord clean: cache cleared\n" );
  const aFresh = faRun([ "query", "--sid", "s-cac001" ]);
  expect( aFresh.status ).toBe( 0 );
  expect( aFresh.stdout ).toContain( "gold" );
  expect( aFresh.stdout ).not.toContain( "blue" );
});
