"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-q7n51v
// @implements s-r4c9mx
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
const faSidecars = ({ fsPosix, fsSidecarTargetState, faOverlay }) => ({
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
  }
});

module.exports = { faSidecars };
