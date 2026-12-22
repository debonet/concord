"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

const fWriteSpecFiles = ( sDirProject, sDirSpecs, vsFile ) => {
  vsFile.forEach(( sFile ) => {
    const sPath = path.join( sDirProject, sDirSpecs, sFile );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, "# Child spec\n" );
  });
};

// @spec specs/artifact-markers.md
// @proves s-rrjuyz
// @proves s-df9lk4
// @proves s-n7ky2n
// @proves s-x1kbkj
// @proves s-zkmk3f
/* {#ut-q9ga41} */ test( "collection lookup returns sorted child specs and reports invalid children", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-collection-unit-" )
  );
  try{
    fWriteConcord( sDirRoot );
    const sDirAlpha = path.join( sDirRoot, "packages", "alpha" );
    fWriteConcord( sDirAlpha );
    fWriteSpecFiles( sDirAlpha, "specs", [ "z.md", "nested/a.md" ]);
    const sDirBeta = path.join( sDirRoot, "packages", "beta" );
    fWriteConcord( sDirBeta );
    fWriteSpecFiles( sDirBeta, "specs", [ "b.md" ]);
    const aReader = faContextModel( sDirRoot, { bUseParseCache: false }).reader;

    expect( aReader.fvaSpecCollection( "packages/*/specs/" )).toEqual({
      vsPath: [
        "packages/alpha/specs/nested/a.md",
        "packages/alpha/specs/z.md",
        "packages/beta/specs/b.md"
      ],
      sReason: null
    });
    expect( Object.keys( aReader.fvaSpecCollection( "packages/*/specs/" )))
      .toEqual([ "vsPath", "sReason" ]);
    expect( aReader.fvaSpecCollection( "empty/*/specs/" )).toEqual({
      vsPath: [], sReason: null
    });

    const sDirNoConfig = path.join( sDirRoot, "unconfigured", "alpha" );
    fWriteSpecFiles( sDirNoConfig, "specs", [ "a.md" ]);
    expect( aReader.fvaSpecCollection( "unconfigured/*/specs/" )).toEqual({
      vsPath: [],
      sReason: "matched directory is not a child project with a specs directory"
    });

    const sDirWrong = path.join( sDirRoot, "wrong", "alpha" );
    fWriteConcord( sDirWrong, { spec_directories: [ "docs" ] });
    fWriteSpecFiles( sDirWrong, "docs", [ "a.md" ]);
    expect( aReader.fvaSpecCollection( "wrong/*/specs/" )).toEqual({
      vsPath: [], sReason: "child project does not declare the collection spec directory"
    });

    const sDirMissing = path.join( sDirRoot, "missing", "alpha" );
    fWriteConcord( sDirMissing );
    expect( aReader.fvaSpecCollection( "missing/*/specs/" )).toEqual({
      vsPath: [], sReason: "matched child project has no specs directory"
    });

    const sDirEmpty = path.join( sDirRoot, "empty-specs", "alpha" );
    fWriteConcord( sDirEmpty );
    fWriteSpecFiles( sDirEmpty, "specs", [ "note.txt" ]);
    expect( aReader.fvaSpecCollection( "empty-specs/*/specs/" )).toEqual({
      vsPath: [], sReason: "matched child project has no .md spec file"
    });
  }
  finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
