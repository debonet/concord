"use strict";

const path = require( "path" );
const { fvaWalkProjectPaths } = require( "./project-path-walking.js" );

const faImplementationMethods = ({ fsPosix, fbFileForLanguages }) => {
  // @implements s-sg7zoy
  // #im-b677c3c3
  // @tested-by #ut-e801j7
  const fvaCodeWithoutSuiteFiles = ( vaGuided, vsDirSuite ) => (
    vaGuided.filter(( aFile ) => aFile.bSide || !vsDirSuite.some(( sDir ) => (
      aFile.sPath === sDir || aFile.sPath.startsWith( sDir + path.sep )
    )))
  );

  return {
  fvsPathFile( sDirRel ){
    return fvaWalkProjectPaths(
      this.sDirRoot, [ sDirRel ], this.aConfig.vsDirIgnored,
      this.vsProjectExcludedRoot
    );
  },

  // @implements s-2l6ys1
  // @implements s-m4fr78
  // @implements s-j9gjiz
  // @implements s-599efd
  // @implements s-71c3e9
  // @implements s-126b1d
  // @implements s-375f4f
  // #im-6b2a9b2a
  // @tested-by #it-o4fn63
  // @tested-by #it-pwgbb8
  // @tested-by #it-w02c66
  // @tested-by #it-0e7gjp
  // @tested-by #it-nnvlg3
  // @tested-by #ut-cu6vur
  // @tested-by #ut-q8a6w2
  // @tested-by #ut-w9pp4h
  faFilesRead(){
    const vsDirSuite = this.fvsDirExpanded(
      this.aConfig.vaSuite.flatMap(( aSuite ) => aSuite.vsDir )
    );
    const vsPathRead = Array.from( new Set(
      this.fvsDirExpanded( this.aConfig.vsDirRead )
        .flatMap(( sDir ) => this.fvsPathFile( sDir ))
        .filter(( sPath ) => fbFileForLanguages(
          sPath, this.aConfig.vsLanguage, this.sDirRoot,
          ( sReadPath ) => this.fsTextAt( sReadPath )
        ))
    )).sort();
    const vsPathTree = Array.from( new Set(
      this.fvsDirExpanded( this.aConfig.vsDirRead )
        .flatMap(( sDir ) => this.fvsPathFile( sDir ))
    )).sort();
    const { vaSide, vaSideBad } = this.faSidecars(
      vsPathTree, ( sPath ) => fbFileForLanguages(
        sPath, this.aConfig.vsLanguage, this.sDirRoot,
        ( sReadPath ) => this.fsTextAt( sReadPath )
      ),
      new Set( this.fvaTest().map(( aFile ) => fsPosix( aFile.sPath )))
    );
    const vaGuided = this.fvaFile( vsPathRead ).concat( vaSide );
    return {
      vaGuided,
      vaCiter: fvaCodeWithoutSuiteFiles( vaGuided, vsDirSuite ),
      vaSideBad
    };
  },

  fvaFileCiting(){
    const vsDir = this.fvsDirExpanded( this.aConfig.vsDirRead.concat(
      this.aConfig.vaSuite.flatMap(( aSuite ) => aSuite.vsDir )
    ));
    return this.fvaFile( Array.from( new Set(
      vsDir
        .flatMap(( sDir ) => this.fvsPathFile( sDir ))
        .filter(( sPath ) => fbFileForLanguages(
          sPath, this.aConfig.vsLanguage, this.sDirRoot,
          ( sReadPath ) => this.fsTextAt( sReadPath )
        ))
    )).sort()).map(( aFile ) => this.faFile( fsPosix( aFile.sPath )));
  }
  };
};

module.exports = { faImplementationMethods };
