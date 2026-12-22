"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fClearCache } = require( "../project-index/scripts/parse-cache.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `concord-cache-clean-unit-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/concord-process.md
// @proves s-nl7dsj
// @proves s-rm0019
// @proves s-55c4ab
// @proves s-b80636
/* {#ut-svb891} */ test( "clean removes both cache locations and is idempotent", () => {
  const sPathGitCache = path.join( sRoot, ".git", "concord", "cache" );
  const sPathTempCache = path.join( sRoot, "tmp", "concord", "cache" );

  [ sPathGitCache, sPathTempCache ].forEach(( sPath ) => {
    fs.mkdirSync( sPath, { recursive: true });
    fs.writeFileSync( path.join( sPath, "entry.bin" ), "cached data" );
  });

  fClearCache( sRoot );

  assert.strictEqual( fs.existsSync( sPathGitCache ), false );
  assert.strictEqual( fs.existsSync( sPathTempCache ), false );
  assert.doesNotThrow(() => fClearCache( sRoot ),
    "clearing a missing cache is successful and repeatable" );
});

// @spec specs/model-assisted-modularization.md
// @proves s-e2926d
/* {#ut-cln8r1} */ test( "concord clean preserves accepted module maps and proposals", () => {
  const sPathMap = path.join( sRoot, ".concord/module-map.json" );
  const sPathProposal = path.join(
    sRoot, ".concord/modularization-proposals/proposal.json"
  );
  const sPathWorklist = path.join(
    sRoot, ".concord/modularization-worklists/proposal.json"
  );
  const sPathDecision = path.join(
    sRoot, ".concord/module-proposal-decisions/recommendation.json"
  );
  fs.mkdirSync( path.dirname( sPathProposal ), { recursive: true });
  fs.mkdirSync( path.dirname( sPathWorklist ), { recursive: true });
  fs.mkdirSync( path.dirname( sPathDecision ), { recursive: true });
  fs.writeFileSync( sPathMap, "module map\n" );
  fs.writeFileSync( sPathProposal, "proposal\n" );
  fs.writeFileSync( sPathWorklist, "worklist\n" );
  fs.writeFileSync( sPathDecision, "decision\n" );
  let sOut = "", sErr = "";
  assert.strictEqual( require( "../scripts/clean.js" ).fzMain(
    [], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  ), 0, sErr );
  assert.match( sOut, /cache cleared/ );
  assert.strictEqual( fs.readFileSync( sPathMap, "utf8" ), "module map\n" );
  assert.strictEqual( fs.readFileSync( sPathProposal, "utf8" ), "proposal\n" );
  assert.strictEqual( fs.readFileSync( sPathWorklist, "utf8" ), "worklist\n" );
  assert.strictEqual( fs.readFileSync( sPathDecision, "utf8" ), "decision\n" );
});
