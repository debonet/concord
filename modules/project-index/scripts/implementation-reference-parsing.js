"use strict";

const { aFormImplements, aFormTestedBy, aFormChecks } = require(
  "./implementation-directive-syntax.js"
);

// @implements s-29je0v
// @implements s-2bvqmm
// @implements s-er2ah2
// #im-19ea53e5
// @tested-by #ut-8rd3h1
// @tested-by #ut-8d7k2m
const faImplementationReferenceParsing = ({
  faLanguageForPath, fvaRegionScope, fsPosix
}) => {
  const reFollowsLoose = /@follows\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;
  const aSidecarDirective = {
    implements: {
      reLoose: aFormImplements.reLoose,
      reWell: /^@implements +[a-z]-[a-z0-9]{6}(?:@[0-9a-f]{7})?$/
    },
    "tested-by": {
      reLoose: aFormTestedBy.reLoose,
      reWell: /^@tested-by +\S+$/
    },
    checks: {
      reLoose: aFormChecks.reLoose,
      reWell: /^@checks +[a-z]-[a-z0-9]{6}@[0-9a-f]{7}$/
    },
    follows: {
      reLoose: reFollowsLoose,
      reWell: /^@follows +[a-z]-[a-z0-9]{6}@[0-9a-f]{7}$/
    }
  };
  const vsSidecarMisplaced = [ "spec", "proves", "guards", "test-wrapper" ];
  const vnKindOrder = { implements: 0, "tested-by": 1, checks: 2 };
  const vsCodeKind = [ "implements", "tested-by", "checks" ];

  const fvaSidecarLine = ( aFile ) => ( aFile.vaOverlayDirective || [])
    .map(( aOverlay ) => ({
      sText: aOverlay.sText.trim(),
      sPath: aFile.sPathSidecar,
      sPathCode: fsPosix( aFile.sPath ),
      nLine: aOverlay.nSidecarLine,
      nRegionLine: aOverlay.nVirtualLine
    }))
    .map(( aLine ) => {
      const sKind = Object.keys( aSidecarDirective ).concat(
        vsSidecarMisplaced
      ).find(( sName ) => aLine.sText.startsWith( "@" + sName )) || null;
      const aDirective = aSidecarDirective[ sKind ];
      const vsLoose = aDirective === undefined
        ? null : aLine.sText.match( aDirective.reLoose );
      return {
        ...aLine,
        sKind: sKind || "none",
        sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
        sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
        bWell: aDirective !== undefined && aDirective.reWell.test( aLine.sText ),
        bMisplaced: vsSidecarMisplaced.includes( sKind )
      };
    });

  // @implements s-22a0wo
  // @tested-by #it-0e7gjp
  // @tested-by #ut-n3rrbg
  // @tested-by #ut-jp70wa
  // @implements s-473kbr
  // @tested-by #it-t6hhix
  // #im-ee7a8594
  const fvaCodeReferenceForSide = ( aFile ) => {
    const vaLine = fvaSidecarLine( aFile )
    .filter(( aLine ) => !/^#im-(?:[a-f0-9]{8}|\?)$/.test( aLine.sText ))
    .filter(( aLine ) => aLine.sKind !== "follows" );
  // @implements s-v7ww36
  // #im-1bf8bef8
  // @tested-by #ut-2ml5ji
    return vaLine.map(( aLine ) => ({
      ...aLine,
      bMisplaced: aLine.bMisplaced || aLine.sKind === "none"
    }));
  };

  const fvaCodeReferenceForFile = ( aFile ) => {
    const vaParsedRef = aFile.bSide
      ? fvaCodeReferenceForSide( aFile )
      : ( faLanguageForPath( aFile.sPath, aFile.sText ) || {
        fvaCodeReference: () => []
      }).fvaCodeReference( aFile );
    const vaRef = aFile.bSide ? vaParsedRef
      : vaParsedRef.filter(( aRef ) => vsCodeKind.includes( aRef.sKind ));
    const vaOtherRef = aFile.bSide ? []
      : vaParsedRef.filter(( aRef ) => !vsCodeKind.includes( aRef.sKind ));
    const vaScoped = fvaRegionScope(
      vaRef, aFile.sText, true, vaRef, Boolean( aFile.bSide )
    );
    // @implements s-tmfilh
    // @implements s-bnd030
    // @tested-by #it-abub43
    // @tested-by #ut-b6p4x2
    // #im-348a59a8
    const vaMapped = aFile.bSide
      ? vaScoped.map(( aRef ) => {
        const vnTargetLine = ( aFile.vnLineMap || []).slice(
          aRef.nSourceStartLine - 1, aRef.nSourceEndLine - 1
        ).filter(( nLine ) => nLine !== null );
        if( vnTargetLine.length === 0 ){
          return { ...aRef, bSourceTargetRange: true, bEmptySourceRegion: true };
        }
        return {
          ...aRef,
          bSourceTargetRange: true,
          nSourceStartLine: Math.min( ...vnTargetLine ),
          nSourceEndLine: Math.max( ...vnTargetLine ) + 1
        };
      })
      : vaScoped;
    vaMapped.sort(( aA, aB ) => (
      vnKindOrder[ aA.sKind ] - vnKindOrder[ aB.sKind ]
        || aA.nLine - aB.nLine
    ));
    return aFile.bSide ? vaMapped : vaMapped.concat( vaOtherRef );
  };

  return { fvaCodeReferenceForFile };
};

module.exports = { faImplementationReferenceParsing };
