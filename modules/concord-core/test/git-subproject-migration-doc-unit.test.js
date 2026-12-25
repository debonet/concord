"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sGuide = fs.readFileSync( path.resolve( __dirname,
  "../../../docs/migration-20261225.md" ), "utf8" );

// @proves s-6g7x4x
// @proves s-6g7x4y
// @proves s-6g7x4z
// @proves s-6g7x50
// @proves s-6g7x5h
/* {#ut-gpr010} */ test( "documents an explicit history-preserving child-project migration", () => {
  expect( sGuide ).toMatch( /human-provided repository location/u );
  expect( sGuide ).toMatch( /does not create the remote, fetch, push, publish, or contact a Git host/u );
  expect( sGuide ).toMatch( /stop without edits if anything is missing, overlapping, occupied, or ambiguous/u );
  expect( sGuide ).toMatch( /Git history-preserving transfer/u );
  expect( sGuide ).toMatch( /integrity hashes/u );
  expect( sGuide ).toMatch( /source and test imports, test setup, build configuration, package scripts/u );
  expect( sGuide ).toMatch( /module_id.*required.*true/u );
  expect( sGuide ).toMatch( /same id and name/u );
  expect( sGuide ).toMatch( /do not perform this conversion automatically/u );
  expect( sGuide ).toMatch( /`concord propose-modules --apply` does not perform it/u );
  expect( sGuide ).not.toMatch( /concord migrate module-to-subproject/u );
});
