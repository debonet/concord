"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );

const sWorkflow = fs.readFileSync( path.join(
  __dirname, "..", ".github", "workflows", "deploy-site.yml"
), "utf8" );

// @proves s-ld8r6k
/* {#ut-9zqe7t} */ test( "the Pages workflow stages only static site files and deploys that artifact", () => {
  assert.match( sWorkflow,
    /rsync -a --exclude='\*\.concord' site\/ "\$RUNNER_TEMP\/concord-site\/"/ );
  assert.match( sWorkflow,
    /actions\/upload-pages-artifact@v4[\s\S]*?path: \$\{\{ runner\.temp \}\}\/concord-site/ );
  assert.match( sWorkflow, /actions\/deploy-pages@v5/ );
  assert.doesNotMatch( sWorkflow, /\bnpm\s+(?:install|run|publish|pack)\b/ );
});
