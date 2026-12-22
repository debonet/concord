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
const asSkipDirectory = new Set([ ".git", "coverage", "node_modules", "tmp" ]);

// @implements s-6h2r9x
// @implements s-7m4p2q
// @implements s-v4m8q2
// @implements s-8v2n6f
// @implements s-7r4m1c
// @tested-by #ut-83dazp
// #im-3ff8efbb
const fvaParserModulePaths = ( sDirRoot ) => {
  void sDirRoot;
  let sRoot = __dirname;
  while( !fs.existsSync( path.join( sRoot, "concord.json" ))
    && path.dirname( sRoot ) !== sRoot
  ){
    sRoot = path.dirname( sRoot );
  }
  const sDirModules = path.join( sRoot, "modules" );
  const vsModule = fs.existsSync( sDirModules )
    ? fs.readdirSync( sDirModules ).sort() : [];
  const vsNamedParser = new Set([
    "relationship-index.js", "project-source-reader.js",
    "tree.js", "tree-data.js", "tree-navigation.js", "tree-source-data.js",
    "tag-retrieval.js", "tag-retrieval-cache.js", "tag-retrieval-index.js"
  ]);
  const vaParserPath = [];
  const fvaScriptFiles = ( sDirScripts ) => {
    if( !fs.existsSync( sDirScripts )){ return []; }
    return fs.readdirSync( sDirScripts, { withFileTypes: true })
      .flatMap(( aEntry ) => {
        const sPath = path.join( sDirScripts, aEntry.name );
        return aEntry.isFile() && aEntry.name.endsWith( ".js" ) ? [ sPath ]
          : aEntry.isDirectory() ? fvaScriptFiles( sPath ) : [];
      });
  };
  const fvaScriptDirectories = ( sDir ) => {
    if( !fs.existsSync( sDir )){ return []; }
    return fs.readdirSync( sDir, { withFileTypes: true })
      .filter(( aEntry ) => aEntry.isDirectory())
      .filter(( aEntry ) => !asSkipDirectory.has( aEntry.name ))
      .flatMap(( aEntry ) => {
        const sPath = path.join( sDir, aEntry.name );
        return aEntry.name === "scripts" ? [ sPath ]
          : fvaScriptDirectories( sPath );
      });
  };
  for( const sModule of vsModule ){
    const sDirModule = path.join( sDirModules, sModule );
    for( const sDirScripts of fvaScriptDirectories( sDirModule )){
      for( const sPath of fvaScriptFiles( sDirScripts )){
        const sName = path.basename( sPath );
        const bLanguageReader = sPath.split( path.sep ).includes( "languages" );
        if( vsNamedParser.has( sName )
          || asParserPrefix.some(( sPrefix ) => sName.startsWith( sPrefix ))
          || bLanguageReader
        ){
          vaParserPath.push( sPath );
        }
      }
    }
  }
  const sPathDependencyParser = require.resolve( "@babel/parser" );
  return Array.from( new Set( vaParserPath ))
    .sort()
    .concat([ sPathDependencyParser ]);
};

const faParserModuleBytes = ( sDirRoot ) => (
  fvaParserModulePaths( sDirRoot ).map(( sPath ) => fs.readFileSync( sPath ))
);

module.exports = { faParserModuleBytes, fvaParserModulePaths };
