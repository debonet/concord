"use strict";

const { faModel, fvnLineStart, fnLineAt, TreeReader } = require(
  "./spec-map-index.js"
);
const { fsPosix } = require( "./spec-coverage-collect.js" );

const faTestIndex = ( aModel, vaTestText ) => {
  const avnLineStartForPath = new Map( vaTestText.map(( aFile ) => [
    fsPosix( aFile.sPath ), fvnLineStart( aFile.sText.split( "\n" ))
  ]));
  return new Map( aModel.vaTestParsed.map(( aTest ) => {
    const vnLineStart = avnLineStartForPath.get( aTest.sPath ) || [ 0 ];
    const vaPlace = aTest.vaCall
      .filter(( aCall ) => aCall.sKind === "test" )
      .map(( aCall ) => ({
        aCall,
        nOffsetFirst: aCall.nStart,
        nOffsetAfter: aCall.nEnd,
        nLineFirst: aCall.nLine + 1,
        nColumnFirst: aCall.nStart - vnLineStart[ aCall.nLine ] + 1,
        nLineLast: fnLineAt( vnLineStart, Math.max( 0, aCall.nEnd - 1 )) + 1
      }));
    return [ aTest.sPath, { vaPlace, vnLineStart }];
  }));
};

class LinkReader {
  constructor( sDirRoot, aConfig ){
    this.reader = new TreeReader( sDirRoot, aConfig );
  }

  // @implements s-ul3cij
  // #im-ac882512
  // @tested-by #ut-pup8zc
  // @tested-by #it-kaagmo
  faLinks(){
    const vaTest = this.reader.fvaTest();
    const aModel = faModel({ vaSpec: this.reader.fvaSpec(), vaTest });
    return { aModel, aTestIndex: faTestIndex( aModel, vaTest ) };
  }
}

module.exports = { LinkReader };
