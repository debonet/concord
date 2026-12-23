"use strict";

const { ConfigReader } = require( "../scripts/concord-config.js" );

// @spec specs/concord-process.md
// @proves s-nst7o0
// @proves s-zupjie
/* {#ut-upgflg} */ test( "fvsDirExpanded composes project-relative paths around one-segment wildcards", () => {
  const reader = new ConfigReader( "/virtual/project" );
  const vaCall = [];
  reader.fvsDirChild = ( sDir, vsDirIgnored ) => {
    vaCall.push([ sDir, vsDirIgnored ]);
    return sDir === "intent"
      ? [ "intent/goals", "intent/decisions" ]
      : sDir === "packages" ? [ "packages/web", "packages/api" ] : [];
  };

  expect( reader.fvsDirExpanded( "intent/*/specs", [ "vendor" ]))
    .toEqual([ "intent/goals/specs", "intent/decisions/specs" ]);
  expect( vaCall ).toEqual([ [ "intent", [ "vendor" ]] ]);

  expect( reader.fvsDirExpanded( "packages/*", [] ))
    .toEqual([ "packages/web", "packages/api" ]);
  expect( vaCall.at( -1 )).toEqual([ "packages", [] ]);
});
