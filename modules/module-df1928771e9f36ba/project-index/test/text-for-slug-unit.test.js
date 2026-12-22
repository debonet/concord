"use strict";

const { fsHashForText, fsNormal } = require(
  "../../artifact-model/scripts/artifact-text-identity.js"
);
const { TargetHasher } = require(
  "../scripts/artifact-target-hashing.js"
);

// @proves s-a4iq36
/* {#ut-9x5e2u} */ test( "hashes the text under a heading slug through the target hasher", () => {
  const aSpec = {
    sPath: "specs/a.md",
    vsLine: [
      "# Overview", "Prose.", "### API", "API text.",
      "#### Calls", "Call text.", "## Errors", "Error text."
    ],
    vsKind: [
      "heading", "paragraph", "heading", "paragraph",
      "heading", "paragraph", "heading", "paragraph"
    ],
    asSlug: new Set([ "api", "calls", "errors" ])
  };
  const aModel = {
    vaMarker: [],
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map(),
    vaSpecParsed: [ aSpec ]
  };
  const aFiles = {
    fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
    fvaSpecCollection: () => ({ vsPath: [], sReason: null })
  };
  const aHasher = new TargetHasher( aModel, {
    aFiles, fbExists: () => true
  });
  const fsExpectedHash = ( sText ) => fsHashForText( fsNormal( sText ));

  expect( aHasher.fsHash( "specs/a.md#api" )).toBe( fsExpectedHash([
    "### API", "API text.", "#### Calls", "Call text."
  ].join( "\n" )));
  expect( aHasher.fsHash( "specs/a.md#calls" )).toBe(
    fsExpectedHash( "#### Calls\nCall text." )
  );
  expect( aHasher.fsHash( "specs/a.md#errors" )).toBe(
    fsExpectedHash( "## Errors\nError text." )
  );
});
