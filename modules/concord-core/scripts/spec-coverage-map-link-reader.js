"use strict";

const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fvnLineStart, fnLineAt } = require( "../../artifact-model/scripts/source-text-utilities.js" );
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
    const aContext = faContextModel( sDirRoot );
    this.reader = aContext.reader;
    this.aModel = aContext.aModel;
  }

  // @implements s-ul3cij
  // #im-ac882512
  // @tested-by #ut-pup8zc
  // @tested-by #it-kaagmo
  faLinks(){
    const vaTest = this.reader.fvaTest();
    const aModel = this.aModel;
    return { aModel, aTestIndex: faTestIndex( aModel, vaTest ) };
  }
}

module.exports = { LinkReader };
