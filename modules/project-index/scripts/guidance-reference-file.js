"use strict";

// @implements s-1q7c5m
// #im-4f553405
// @tested-by #ut-7pvqge
const faGuidanceReferenceForFile = ({
  faLanguageForPath = () => null,
  fvaSidecarLine
} = {}) => {
  const reFollowsLoose = /@follows\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;
  const reFollowsSideWell = /^@follows +[a-z]-[a-z0-9]{6}@[0-9a-f]{7}$/;
  const fvaOverlayFollows = ( aFile ) => {
    const vaDirective = aFile.vaOverlayDirective || [];
    return vaDirective.flatMap(( aOverlay ) => {
      const sText = aOverlay.sText.trim();
      if( !sText.startsWith( "@follows" )){ return [];}
      const vsLoose = sText.match( reFollowsLoose );
      return [{
        sPath: aFile.sPathSidecar,
        nLine: aOverlay.nSidecarLine,
        sText,
        bWell: reFollowsSideWell.test( sText ),
        sId: vsLoose === null ? "" : vsLoose[ 1 ],
        sHash: vsLoose === null ? "" : vsLoose[ 2 ] || ""
      }];
    });
  };

  return ( aFile ) => {
    if( aFile.bSide ){
      return ( fvaSidecarLine
        ? fvaSidecarLine( aFile )
        : fvaOverlayFollows( aFile )
      ).filter(( aLine ) => aLine.sKind === undefined
        ? aLine.sText.startsWith( "@follows" ) : aLine.sKind === "follows" )
        .map(( aLine ) => ({
          sPath: aLine.sPath,
          nLine: aLine.nLine,
          sText: aLine.sText,
          bWell: aLine.bWell,
          sId: aLine.sTarget === undefined ? aLine.sId : aLine.sTarget,
          sHash: aLine.sStamp === undefined ? aLine.sHash : aLine.sStamp
        }));
    }
    const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
    return aLanguage === null || typeof aLanguage.fvaFollows !== "function"
      ? [] : aLanguage.fvaFollows( aFile );
  };
};

module.exports = { faGuidanceReferenceForFile };
