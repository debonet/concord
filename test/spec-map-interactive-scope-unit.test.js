"use strict";

const { faMap } = require( "../scripts/spec-map-index.js" );

const fsSpec = ( sPath, sId ) => ({
  sPath,
  sText: `# ${sPath}\n\n* {#${sId}} **Do:** open the screen. **Look for:** a result.\n`
});

// @proves s-bxs0rr
/* {#ut-qkfw46} */ test( "interactive checks are reported globally and scoped to their spec", () => {
  const aInput = {
    vaSpec: [ fsSpec( "specs/a.md", "i-check1" ), fsSpec( "specs/b.md", "i-check2" ) ],
    vaTest: []
  };

  expect( faMap( aInput ).vaNoCode.map(( aCheck ) => aCheck.aMarker.sId ))
    .toEqual([ "i-check1", "i-check2" ]);
  expect( faMap({ ...aInput, sPathSpec: "specs/b.md" }).vaNoCode.map(( aCheck ) => (
    aCheck.aMarker.sId
  ))).toEqual([ "i-check2" ]);
});
