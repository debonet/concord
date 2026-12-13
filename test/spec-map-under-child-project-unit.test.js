"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-n7ky2n
/* {#ut-ocsq3n} */ test( "recognizes paths below a descendant Concord project root", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-under-child-project-unit-" )
  );
  try{
    const aReader = new TreeReader( sDirRoot, { vsDirIgnored: [] });
    expect( aReader.fbUnderChildProject( "specs/root.md" )).toBe( false );
    expect( aReader.fbUnderChildProject( "packages/legacy/specs/a.md" ))
      .toBe( false );

    const sDirChild = path.join( sDirRoot, "packages", "child" );
    fWriteConcord( sDirChild );
    expect( aReader.fbUnderChildProject( "packages/child/specs/a.md" ))
      .toBe( true );
    expect( aReader.fbUnderChildProject(
      "packages/child/modules/nested/specs/a.md"
    )).toBe( true );

    const sPathDirectoryConfig = path.join(
      sDirRoot, "packages", "directory-config", "concord.json"
    );
    fs.mkdirSync( sPathDirectoryConfig, { recursive: true });
    expect( aReader.fbUnderChildProject(
      "packages/directory-config/specs/a.md"
    )).toBe( false );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
