"use strict";

const faTestMethods = ({
  maLanguage, fsPosix, fbTestPathForLanguage, faLanguageForPath, faOverlay
}) => ({
  // @implements s-te9wza
  // @implements s-3oxidy
  // @implements s-tlwlzr
  // @implements s-shxv5z
  // @implements s-kp16mu
  // @implements s-5c8nup
  // @implements s-76vj6d
  // @implements s-t5x4n8
  // #im-9bde4c8a
  // @tested-by #it-gm843l
  // @tested-by #it-byfloe
  // @tested-by #it-k0wnno
  // @tested-by #it-co7hbp
  // @tested-by #it-gzmspd
  // @tested-by #it-xjngq2
  // @tested-by #it-snx3h6
  // @tested-by #it-ck5b46
  // @tested-by #it-lmsxuc
  // @tested-by #ut-d4zkwp
  // @tested-by #it-ku69v6
  // @tested-by #ut-w8d4p2
  fvaTest(){
    const bTestLanguage = this.aConfig.vsLanguage.some(( sLanguage ) => (
      ( maLanguage.get( sLanguage ) || { fbHasTestFiles: () => false })
        .fbHasTestFiles()
    ));
    const vaTestLanguage = this.aConfig.vsLanguage.map(( sLanguage ) => (
      maLanguage.get( sLanguage )
    )).filter( Boolean );
    const vsDirTest = this.fvsDirExpanded(
      this.aConfig.vsDirTest === undefined
        ? this.aConfig.vaSuite.flatMap(( aSuite ) => aSuite.vsDir)
        : this.aConfig.vsDirTest
    );
    const vsPathExplicit = this.aConfig.vsPathTest || [];
    const asPathExplicit = new Set( vsPathExplicit.map( fsPosix ));
    const vsPathTest = Array.from( new Set(
      vsDirTest.flatMap(( sDir ) => this.fvsPathUnder( sDir, ( sPath ) => (
        bTestLanguage && vaTestLanguage.some(( aLanguage ) => (
          fbTestPathForLanguage( aLanguage, sPath )
        ))
      ))).concat( vsPathExplicit )
    ));
    const vaTest = this.fvaFile( vsPathTest ).map(( aFile ) => ({
      ...aFile,
      bExplicitTest: asPathExplicit.has( fsPosix( aFile.sPath ))
    }));
    return vaTest.map(( aFile ) => {
      const sPathSidecar = aFile.sPath + ".concord";
      if( this.fsKind( sPathSidecar ) !== "file" ){ return aFile;}
      const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
      if( typeof aLanguage?.fInsertTestIdentity === "function" ){
        return aFile;
      }
      const aSide = this.faFile( sPathSidecar );
      const aOverlay = faOverlay(
        aFile.sText, aFile.sPath, sPathSidecar, aSide.sText
      );
      const bIdentityOnly = aOverlay.bOk
        && ( aOverlay.vaScopeSeparator || []).length === 0
        && aOverlay.vaDirective.every(( aEntry ) => (
        /^\s*\{#(?:ut|it|t)-(?:[a-z0-9]{6}|\?)(?:\s+[^}]+)?\}\s*$/.test( aEntry.sText )
      ));
      if( !bIdentityOnly ){
        return { ...aFile, sSideProblem: aOverlay.bOk
          ? "test sidecars may contain only test identity markers"
          : aOverlay.sReason };
      }
      const vsLine = aOverlay.sText.split( "\n" );
      aOverlay.vaDirective.forEach(( aEntry ) => {
        vsLine[ aEntry.nVirtualLine - 1 ] = "";
      });
      return {
        ...aFile,
        sText: vsLine.join( "\n" ),
        bSide: true,
        sPathSidecar,
        sTextSidecar: aSide.sText,
        sTextTarget: aFile.sText,
        vaOverlayDirective: aOverlay.vaDirective,
        vnLineMap: aOverlay.vnLineMap
      };
    });
  }
});

module.exports = { faTestMethods };
