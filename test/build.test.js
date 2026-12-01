// @spec specs/build.md

"use strict";

const fs = require( "fs" );
const path = require( "path" );
const aPackage = require( "../package.json" );

const sRoot = path.resolve( __dirname, ".." );

// @proves s-wkn4ht@e2eb501
/* {#t-nx07q4} */ test( "npm test includes the website test in the suite", () => {
  expect( aPackage.scripts.test ).toBe( "jest" );
  expect( aPackage.jest.roots ).toContain( "<rootDir>/test" );
  expect( fs.existsSync(
    path.join( sRoot, "test", "website.test.js" )
  )).toBe( true );
});

// @proves s-p5xc9h@0df203d
/* {#t-te4xor} */ test( "browser installation script installs Chromium", () => {
  expect( aPackage.scripts[ "install:website-browser" ] ).toContain(
    "playwright install chromium"
  );
});
