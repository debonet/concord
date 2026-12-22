"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @proves s-bqv6fu
// @proves s-0w4rbg
/* {#ut-v9gfk2} */ test( "rules_files is optional and accepts only project-relative paths", () => {
  const aOmitted = faConfigForText( fsConcordJson());
  expect( aOmitted.sProblem ).toBeNull();
  expect( aOmitted.aConfig.vsPathRules ).toBeUndefined();

  [ [], [ "AGENTS.md", "CLAUDE.md" ]].forEach(( vsPath ) => {
    const aConfig = faConfigForText( fsConcordJson({ rules_files: vsPath }));
    expect( aConfig.sProblem ).toBeNull();
  });

  [ "../outside.md", "/outside.md", 3 ].forEach(( xPath ) => {
    const aConfig = faConfigForText( fsConcordJson({ rules_files: [ xPath ]}));
    expect( aConfig.aConfig ).toBeNull();
    expect( aConfig.sProblem ).toContain( "rules_files" );
  });
});
