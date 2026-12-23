"use strict";

const { fsHashForText, fsNormal } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { TargetHasher } = require( "../../project-index/scripts/artifact-target-hashing.js" );

const faModel = ( vaMarker, vaSpecParsed = [] ) => {
  const avaMarkerForId = new Map();
  const avaMarkerForBody = new Map();
  vaMarker.forEach(( aMarker ) => {
    const vaId = avaMarkerForId.get( aMarker.sId ) || [];
    avaMarkerForId.set( aMarker.sId, vaId.concat([ aMarker ]));
    const sBody = aMarker.sId.slice( 2 );
    const vaBody = avaMarkerForBody.get( sBody ) || [];
    avaMarkerForBody.set( sBody, vaBody.concat([ aMarker ]));
  });
  return { vaMarker, avaMarkerForId, avaMarkerForBody, vaSpecParsed };
};

// @proves s-a4iq36
/* {#it-qaburo} */ test( "hashes resolved spec ids, paths, headings, and collections", () => {
  const aSpec = {
    sPath: "specs/a.md",
    vsLine: [ "# Alpha", "## API", "Contract text." ],
    vsKind: [ "heading", "heading", "body" ],
    asSlug: new Set([ "api" ])
  };
  const aFiles = {
    fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
    fvaSpecCollection: () => ({ vsPath: [], sReason: null }),
    fsKind: ( sPath ) => sPath === "specs/a.md" ? "file" : null,
    fsTextAt: () => "# Alpha\n## API\nContract text.\n",
    fvsPathFile: () => []
  };
  const aHasher = new TargetHasher(
    faModel([{ sId: "s-abcdef", sHash: "1234567" }], [ aSpec ]),
    { aFiles, fbExists: () => true }
  );

  expect( aHasher.fsHash( "s-abcdef" )).toBe( "1234567" );
  expect( aHasher.fsHash( "specs/a.md" )).toBe(
    fsHashForText( fsNormal( "# Alpha\n## API\nContract text.\n" ))
  );
  expect( aHasher.fsHash( "specs/a.md#api" )).toBe(
    fsHashForText( fsNormal( "## API\nContract text." ))
  );
  expect( aHasher.fsHash( "packages/*/specs/" )).toBe( fsHashForText( "" ));
  expect( new TargetHasher( faModel([]), {
    aFiles, fbExists: () => false
  }).fsHash( "specs/missing.md" )).toBeNull();
});
