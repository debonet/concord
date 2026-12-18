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
  for( const sModule of vsModule ){
    const sDirScripts = path.join( sDirModules, sModule, "scripts" );
    if( !fs.existsSync( sDirScripts )){ continue; }
    for( const sName of fs.readdirSync( sDirScripts ).sort()){
      if( !sName.endsWith( ".js" ) ){ continue; }
      if( vsNamedParser.has( sName )
        || asParserPrefix.some(( sPrefix ) => sName.startsWith( sPrefix ))
      ){
        vaParserPath.push( path.join( sDirScripts, sName ));
      }
    }
    const sDirLanguages = path.join( sDirScripts, "languages" );
    if( fs.existsSync( sDirLanguages )){
      vaParserPath.push( ...fs.readdirSync( sDirLanguages ).sort()
        .filter(( sName ) => sName.endsWith( ".js" ))
        .map(( sName ) => path.join( sDirLanguages, sName ))
      );
    }
  }
  const sPathDependencyParser = require.resolve( "@babel/parser" );
  return Array.from( new Set( vaParserPath ))
    .sort()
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
