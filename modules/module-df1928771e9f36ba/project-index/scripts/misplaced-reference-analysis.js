"use strict";

const { fvnLineStart, fnLineAt } = require( "../../artifact-model/scripts/source-text-utilities.js" );

// @implements s-y8m2wd
// @tested-by #ut-w9pclm
// #im-c92b908c
const faCreateMisplacedReferenceAnalysis = ({
  faLanguageForPath, aFormLink, aFormGuard, aFormImplements,
  aFormTestedBy, aFormChecks
}) => {
  const vtKindCodeReference = [
    // @implements s-dkjdl0
    // #im-ec284c1a
    // @tested-by #ut-swd37m
    [ "proves", aFormLink.reText, aFormLink.reLoose ],
    [ "guards", aFormGuard.reText, aFormGuard.reLoose ],
    [ "implements", aFormImplements.reText, aFormImplements.reLoose ],
    [ "tested-by", aFormTestedBy.reText, aFormTestedBy.reLoose ],
    [ "checks", aFormChecks.reText, aFormChecks.reLoose ]
  ];

  const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );

  // @implements s-4q8n2d
  // @implements s-5n8rw2
  // #im-aa775b7d
  // @tested-by #ut-cv46k9
  const faRefMisplacedAt = (
    aFile, vsLine, nLine, sAfter, nComment
  ) => {
    const nLineStart = fvnLineStart( vsLine )[ nLine ];
    const sBefore = vsLine[ nLine ].slice( 0, nComment - nLineStart );
    if( sBefore.trim() === "" ){ return [];}
    return vtKindCodeReference
      .filter(([ , reText ]) => reText.test( sAfter ))
      .map(([ sKind, , reLoose ]) => {
        const vsLoose = sAfter.match( reLoose );
        return {
          sPath: fsPosix( aFile.sPath ),
          nLine: nLine + 1,
          sKind,
          sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
          sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
          bWell: false,
          bMisplaced: true,
          sText: vsLine[ nLine ].trim()
        };
      });
  };

  // @implements s-dkjdl0
  // @tested-by #it-fxm9f7
  // @tested-by #ut-rq6m2j
  // #im-5cca855e
  const ftCommentsForCiter = ( aFile ) => {
    const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
    return aLanguage === null ? [ [], [] ] : aLanguage.ftComments( aFile );
  };

  // @implements s-dkjdl0
  // @implements s-8p1r6c
  // #im-f20caf22
  // @tested-by #ut-3r0lrr
  const fvaMisplacedForFile = ( aFile, nLineHeaderEnd ) => {
    const vsLine = aFile.sText.split( "\n" );
    const vnLineStart = fvnLineStart( vsLine );
    const [ vnLine, vnBlock ] = ftCommentsForCiter( aFile );
    return Array.from( new Set( vnLine.concat( vnBlock )))
      .flatMap(( nComment ) => {
        const nLine = fnLineAt( vnLineStart, nComment );
        if( nLine < nLineHeaderEnd ){ return [];}
        const sPrefix = aFile.sText.startsWith( "<!--", nComment )
          ? "<!--" : aFile.sText.startsWith( "/*", nComment ) ? "/*" : "//";
        const sAfter = vsLine[ nLine ]
          .slice( nComment - vnLineStart[ nLine ] + sPrefix.length );
        return faRefMisplacedAt( aFile, vsLine, nLine, sAfter, nComment );
      })
      .sort(( aA, aB ) => aA.nLine - aB.nLine );
  };

  return { faRefMisplacedAt, fvaMisplacedForFile };
};

module.exports = { faCreateMisplacedReferenceAnalysis };
