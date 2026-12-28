"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ParseCache } = require( "../scripts/parse-cache.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "concord-cache-parse-unit-" + process.pid
);

const faCacheInput = ( sPath, sText, nMtimeNs = 1 ) => ({
  sPath,
  sText,
  nSize: String( Buffer.byteLength( sText )),
  sMtimeNs: String( nMtimeNs )
});

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-7tvl91
// @proves s-etnggy
// @proves s-gb47zx
// @proves s-5fqoo5
// @proves s-ies8q2
// @proves s-mc9anz
// @proves s-0vnzcm
// @proves s-ns75aa
/* {#ut-p9mmmr} */ test( "ParseCache reuses current parse results and invalidates only changed inputs", () => {
  const vaParsed = [];
  const fxParse = ( aInput ) => ( vaParsed.push( aInput.sPath ), aInput.sText );
  const aaFile = [ "a", "b", "c" ].map(( sName ) => (
    faCacheInput( `specs/${sName}.md`, `text ${sName}` )
  ));
  const fvaParseFiles = ( aCache, aaInput ) => aaInput.map(( aFile ) => (
    aCache.fxParse( "spec", aFile, fxParse )
  ));

  expect( fvaParseFiles( new ParseCache( sDirFixture, "parse-unit" ), aaFile ) )
    .toEqual([ "text a", "text b", "text c" ]);
  expect( vaParsed ).toEqual([ "specs/a.md", "specs/b.md", "specs/c.md" ]);
  expect( fvaParseFiles( new ParseCache( sDirFixture, "parse-unit" ), aaFile ) )
    .toEqual([ "text a", "text b", "text c" ]);
  expect( vaParsed ).toHaveLength( 3 );

  const aSizeChanged = { ...aaFile[ 1 ], nSize: "99" };
  fvaParseFiles( new ParseCache( sDirFixture, "parse-unit" ), [
    aaFile[ 0 ], aSizeChanged, aaFile[ 2 ]
  ]);
  expect( vaParsed ).toEqual([
    "specs/a.md", "specs/b.md", "specs/c.md", "specs/b.md"
  ]);

  const aMtimeChanged = { ...aaFile[ 1 ], sMtimeNs: "2" };
  fvaParseFiles( new ParseCache( sDirFixture, "parse-unit" ), [
    aaFile[ 0 ], aMtimeChanged, aaFile[ 2 ]
  ]);
  expect( vaParsed ).toEqual([
    "specs/a.md", "specs/b.md", "specs/c.md", "specs/b.md", "specs/b.md"
  ]);

  const aNewFile = faCacheInput( "specs/new.md", "new text" );
  expect( fvaParseFiles(
    new ParseCache( sDirFixture, "parse-unit" ), [ aNewFile ]
  )).toEqual([ "new text" ]);
  expect( vaParsed.at( -1 )).toBe( "specs/new.md" );

  const aRenamedFile = faCacheInput( "specs/renamed.md", "new text" );
  expect( fvaParseFiles(
    new ParseCache( sDirFixture, "parse-unit" ), [ aRenamedFile ]
  )).toEqual([ "new text" ]);
  expect( vaParsed.at( -1 )).toBe( "specs/renamed.md" );

  const aFingerprintInput = faCacheInput( "specs/fingerprint.md", "alpha" );
  expect( new ParseCache( sDirFixture, "parser-a" )
    .fxParse( "spec", aFingerprintInput, fxParse )).toBe( "alpha" );
  expect( new ParseCache( sDirFixture, "parser-b" )
    .fxParse( "spec", aFingerprintInput, fxParse )).toBe( "alpha" );
  expect( vaParsed.slice( -2 )).toEqual([
    "specs/fingerprint.md", "specs/fingerprint.md"
  ]);

  const aSidecar = {
    ...faCacheInput( "test/side.test.js", "test source" ),
    bSide: true,
    sPathSidecar: "test/side.test.js.concord",
    sTextSidecar: "{#ut-abc123}\n",
    sTextTarget: "test source",
    vaOverlayDirective: [{ sText: "{#ut-abc123}", nVirtualLine: 1 }],
    vnLineMap: [ null, 1 ]
  };
  const sSidecarValue = new ParseCache( sDirFixture, "sidecar" )
    .fxParse( "test", aSidecar, ( aInput ) => JSON.stringify( aInput ));
  expect( new ParseCache( sDirFixture, "sidecar" )
    .fxParse( "test", aSidecar, ( aInput ) => JSON.stringify( aInput )))
    .toBe( sSidecarValue );
  const aChangedSidecar = { ...aSidecar, sTextSidecar: "{#ut-def456}\n" };
  expect( new ParseCache( sDirFixture, "sidecar" )
    .fxParse( "test", aChangedSidecar, ( aInput ) => JSON.stringify( aInput )))
    .not.toBe( sSidecarValue );

});

// @proves s-5cd458
// @proves s-e9df70
// @proves s-3a22d5
// @proves s-2541a9
// @proves s-b80636
/* {#ut-7fpanf} */ test( "ParseCache reuses source text until file metadata changes", () => {
  const aTextCache = new ParseCache( sDirFixture, "source-text" );
  const fxRead = jest.fn(() => "source contents");
  expect( aTextCache.fsText( "src/file.js", 15, 1, fxRead ))
    .toBe( "source contents" );
  expect( new ParseCache( sDirFixture, "source-text" )
    .fsText( "src/file.js", 15, 1, fxRead )).toBe( "source contents" );
  expect( fxRead ).toHaveBeenCalledTimes( 1 );
  expect( new ParseCache( sDirFixture, "source-text" )
    .fsText( "src/file.js", 16, 2, fxRead )).toBe( "source contents" );
  expect( fxRead ).toHaveBeenCalledTimes( 2 );
  aTextCache.fInvalidateFile( "src/file.js" );
  expect( new ParseCache( sDirFixture, "source-text" )
    .fsText( "src/file.js", 16, 2, fxRead )).toBe( "source contents" );
  expect( fxRead ).toHaveBeenCalledTimes( 3 );
});
