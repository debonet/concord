"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirRoot = path.join(
  __dirname, "..", "tmp", "concord-reader-write-at-" + process.pid
);

beforeAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-b0mknl
/* {#ut-8tqttk} */ test( "writes a worklist target, creating parents and replacing its contents", () => {
  fWriteConcord( sDirRoot );
  const aReader = faContextModel( sDirRoot, { bUseParseCache: false }).reader;

  aReader.fWriteAt( "out/nested/page.html", "first version" );
  expect( fs.readFileSync( path.join( sDirRoot, "out/nested/page.html" ), "utf8" ))
    .toBe( "first version" );
  aReader.fWriteAt( "out/nested/page.html", "replacement" );
  expect( fs.readFileSync( path.join( sDirRoot, "out/nested/page.html" ), "utf8" ))
    .toBe( "replacement" );
  expect( fs.readdirSync( sDirRoot )).toContain( "out" );
});
