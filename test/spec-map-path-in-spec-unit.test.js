"use strict";

const { TreeReader } = require( "../scripts/spec-map-index.js" );

const faReader = ( aConfig ) => {
  const aReader = new TreeReader( ".", { vsDirIgnored: [], ...aConfig });
  aReader.fvsDirExpanded = ( vsDir ) => vsDir;
  aReader.fbUnderChildProject = ( sPath ) => (
    sPath.startsWith( "packages/child/" )
  );
  return aReader;
};

// @proves s-ky5glg
// @proves s-n7ky2n
/* {#ut-w4f9s4} */ test( "recognizes configured spec, intent, and guidance paths but excludes child projects", () => {
  const aReader = faReader({
    dirs_specs: [ "specs", "modules/specs" ],
    dirs_intents: [ "intent" ],
    dirs_guidance: [ "guidance" ]
  });

  expect( aReader.fbPathInSpec( "specs/core.md" )).toBe( true );
  expect( aReader.fbPathInSpec( "modules/specs/api.md" )).toBe( true );
  expect( aReader.fbPathInSpec( "intent/goals.md" )).toBe( true );
  expect( aReader.fbPathInSpec( "guidance/fixer.md" )).toBe( true );
  expect( aReader.fbPathInSpec( "specs-extra/core.md" )).toBe( false );
  expect( aReader.fbPathInSpec( "packages/child/specs/private.md" ))
    .toBe( false );
});

// @proves s-n7ky2n
/* {#ut-91u39l} */ test( "defaults spec path matching to the root specs directory", () => {
  const aReader = faReader({});
  expect( aReader.fbPathInSpec( "specs/default.md" )).toBe( true );
  expect( aReader.fbPathInSpec( "intent/default.md" )).toBe( false );
});
