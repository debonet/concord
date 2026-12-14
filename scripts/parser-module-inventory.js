"use strict";

const fs = require( "fs" );
const path = require( "path" );

const asParserPrefix = [
  "artifact-", "concord-config", "concord-overlay.js",
  "diagnostic-completeness.js", "guard-form.js", "language-registry.js",
  "modularization", "motive-ruling-analysis.js", "observation",
  "parse-cache.js", "parser-module-inventory.js", "project-source-",
  "relationship-", "specification-statements.js", "tag-retrieval",
  "test-identity-", "test-source-", "unit-coverage-analysis.js"
];

const fvaParserModulePaths = ( sDirRoot ) => {
  void sDirRoot;
  const sDirScripts = __dirname;
  const sDirLanguages = path.join( sDirScripts, "languages" );
  const vaParserPath = Array.from( new Set([
    "relationship-index.js", "project-source-reader.js",
    ...fs.readdirSync( sDirScripts )
      .filter(( sName ) => sName.endsWith( ".js" )
        && asParserPrefix.some(( sPrefix ) => sName.startsWith( sPrefix )))
      .sort(),
    "tree.js", "tree-data.js", "tree-navigation.js", "tree-source-data.js",
    "tag-retrieval.js", "tag-retrieval-cache.js", "tag-retrieval-index.js",
    "languages/index.js",
    ...fs.readdirSync( sDirLanguages )
      .filter(( sName ) => sName.endsWith( ".js" ) && sName !== "index.js" )
      .sort()
      .map(( sName ) => path.join( "languages", sName ))
  ]));
  const sPathDependencyParser = require.resolve( "@babel/parser" );
  return vaParserPath.map(( sPath ) => path.join( sDirScripts, sPath ))
    .concat([ sPathDependencyParser ]);
};

// @implements s-8v2n6f
// @implements s-7r4m1c
// #im-3ff8efbb
// @tested-by #ut-83dazp
const faParserModuleBytes = ( sDirRoot ) => (
  fvaParserModulePaths( sDirRoot ).map(( sPath ) => fs.readFileSync( sPath ))
);

module.exports = { faParserModuleBytes, fvaParserModulePaths };
