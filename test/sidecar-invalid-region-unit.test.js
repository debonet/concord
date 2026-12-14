"use strict";

const path = require( "path" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );

const { TreeReader } = faSourceReader({
  ConfigReader: class {},
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  faLanguageForPath: ( sPath ) => sPath === "test/unowned.test.js"
    ? { fInsertTestIdentity: () => {} } : null,
  faOverlay: () => ({ bOk: false, sReason: "not an insertion diff" })
});

// @proves s-v7ww36
/* {#ut-sfqrpx} */ test( "collects discovered sidecars whose targets cannot be read as overlays", () => {
  const asKind = {
    "src/directory.json": "dir",
    "src/inner.concord": "file",
    "src/commentable.js": "file",
    "test/unowned.test.js": "file",
    "test/identity.test": "file"
  };
  const aReader = Object.create( TreeReader.prototype );
  aReader.fsKind = ( sPath ) => asKind[ sPath ] || null;
  aReader.fsTextAt = () => "test( 'fixture', () => {} );\n";
  aReader.faFile = () => {
    throw new Error( "invalid sidecar target should not be read" );
  };

  const { vaSide, vaSideBad } = aReader.faSidecars([
    "src/missing.json.concord",
    "src/directory.json.concord",
    "src/inner.concord.concord",
    "src/commentable.js.concord",
    "test/unowned.test.js.concord",
    "test/identity.test.concord"
  ], ( sPath ) => sPath === "src/commentable.js", new Set([
    "test/unowned.test.js",
    "test/identity.test"
  ]));

  expect( vaSide ).toEqual([]);
  expect( vaSideBad ).toEqual([
    { sPath: "src/missing.json.concord", sState: "absent" },
    { sPath: "src/directory.json.concord", sState: "not a regular file" },
    { sPath: "src/inner.concord.concord", sState: "side file" },
    { sPath: "src/commentable.js.concord", sState: "commentable" },
    { sPath: "test/unowned.test.js.concord", sState: "test file" }
  ]);
});
