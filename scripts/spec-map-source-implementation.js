"use strict";

const fs = require( "fs" );
const path = require( "path" );

const faImplementationMethods = ({
  fsPosix, fsSidecarTargetState, faOverlay, fbFileForLanguages,
  fvaCodeWithoutSuiteFiles
}) => ({
  // @implements s-yecw0i
  // @implements s-m4fr78
  // @implements s-hux5ev
  // @implements s-wt7bpq
  // #im-31ebb439
  // @tested-by #it-39rpji
  // @tested-by #it-0e7gjp
  // @tested-by #it-t6hhix
  // @tested-by #it-knl4op
  // @tested-by #it-ma9qjw
  // @tested-by #it-ieljb6
  // @tested-by #it-l286jf
  // @tested-by #it-vqb4lt
  // @tested-by #ut-arr0al
  faSidecars( vsPath, fbFileRead, vsTestPath ){
    const vaSide = [];
    const vaSideBad = [];
    vsPath.filter(( sPath ) => sPath.endsWith( ".concord" )).forEach((
      sPathSidecar
    ) => {
      const sPath = fsPosix( sPathSidecar );
      const sPathFile = sPath.slice( 0, -".concord".length );
      const sKind = this.fsKind( sPathFile );
      const sState = fsSidecarTargetState(
        sPathFile, sKind, vsTestPath,
        this.fsTextAt.bind( this ), fbFileRead
      );
      if( sState === "test identity sidecar" ){ return;}
      if( sState !== "read" ){
        // @implements s-v7ww36
        // #im-df40f4f2
        // @tested-by #ut-sfqrpx
        vaSideBad.push({ sPath, sState });
        return;
      }
      const aSide = this.faFile( sPath );
      const sTargetText = this.fsTextAt( sPathFile );
      const aOverlay = faOverlay(
        sTargetText, sPathFile, sPath, aSide.sText
      );
      if( !aOverlay.bOk ){
        vaSideBad.push({ sPath, sState: aOverlay.sReason });
        return;
      }
      const stat = fs.statSync(
        path.join( this.sDirRoot, sPathSidecar ), { bigint: true }
      );
      vaSide.push({
        sPath: sPathFile,
        bSide: true,
        sPathSidecar: sPath,
        nSize: stat.size.toString(),
        sMtimeNs: stat.mtimeNs.toString(),
        sText: aOverlay.sText,
        sTextSidecar: aSide.sText,
        sTextTarget: sTargetText,
        vaOverlayDirective: aOverlay.vaDirective,
        vnLineMap: aOverlay.vnLineMap
      });
    });
    return { vaSide, vaSideBad };
  },

  fvsPathFile( sDirRel ){
    return this.fvsPathWalk( sDirRel ).map( fsPosix ).sort();
  },

  // @implements s-nrp172
  // @implements s-pkmrq7
  // @implements s-0vnzcm
  // @implements s-o2rdbo
  // @implements s-abnt7s
  // #im-a1ba2a8a
  // @tested-by #it-o4fn63
  // @tested-by #it-pwgbb8
  // @tested-by #it-w02c66
  // @tested-by #it-0e7gjp
  // @tested-by #ut-zwa51e
  fvsPathWalk( sDirRel ){
    const sDir = path.join( this.sDirRoot, sDirRel );
    if( !fs.existsSync( sDir )){ return [];}
    return fs.readdirSync( sDir, { withFileTypes: true })
      .filter(( aEntry ) => !this.aConfig.vsDirIgnored.includes( aEntry.name ))
      .flatMap(( aEntry ) => {
        const sPath = path.join( sDirRel, aEntry.name );
        if( aEntry.isDirectory()){ return this.fvsPathWalk( sPath );}
        return aEntry.isFile() ? [ sPath ] : [];
      });
  },

  // @implements s-nrp172
  // @implements s-2l6ys1
  // @implements s-m4fr78
  // @implements s-j9gjiz
  // #im-6b2a9b2a
  // @tested-by #it-o4fn63
  // @tested-by #it-pwgbb8
  // @tested-by #it-w02c66
  // @tested-by #it-0e7gjp
  // @tested-by #it-nnvlg3
  // @tested-by #ut-cu6vur
  faFilesRead(){
    const vsDirSuite = this.fvsDirExpanded(
      this.aConfig.vaSuite.flatMap(( aSuite ) => aSuite.vsDir )
    );
    const vsPathRead = Array.from( new Set(
      this.fvsDirExpanded( this.aConfig.vsDirRead )
        .flatMap(( sDir ) => this.fvsPathWalk( sDir ))
        .filter(( sPath ) => fbFileForLanguages(
          sPath, this.aConfig.vsLanguage, this.sDirRoot
        ))
    )).sort();
    const vsPathTree = Array.from( new Set(
      this.fvsDirExpanded( this.aConfig.vsDirRead )
        .flatMap(( sDir ) => this.fvsPathWalk( sDir ))
    )).sort();
    const { vaSide, vaSideBad } = this.faSidecars(
      vsPathTree, ( sPath ) => fbFileForLanguages(
        sPath, this.aConfig.vsLanguage, this.sDirRoot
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
        .flatMap(( sDir ) => this.fvsPathWalk( sDir ))
        .filter(( sPath ) => fbFileForLanguages(
          sPath, this.aConfig.vsLanguage, this.sDirRoot
        ))
    )).sort()).map(( aFile ) => this.faFile( fsPosix( aFile.sPath )));
  }
});

module.exports = { faImplementationMethods };
