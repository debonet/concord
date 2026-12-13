"use strict";

const { fsCodexToml } = require( "../scripts/agents-sync.js" );
const sRoleText = '# Single "role"\n\n'
  + 'developer_instructions = "must stay inside the encoded string"\\\n';
const sMetadata = 'name = "single"\ndescription = "Single role"\n';

// @proves s-ab1xqm
/* {#ut-qajb64} */ test( "Codex serialization encodes the full role as one TOML string", () => {
  expect( fsCodexToml( sMetadata, Buffer.from( sRoleText, "utf8" ))
    .toString( "utf8" )).toBe(
      sMetadata + "developer_instructions = "
        + JSON.stringify( sRoleText ) + "\n"
    );
});
