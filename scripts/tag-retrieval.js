"use strict";

const { faLookupIndex, fbFresh } = require( "./tag-retrieval-cache.js" );
const {
  faIndex, faMergeChangedFiles
} = require( "./tag-retrieval-index.js" );

const sUsage = "usage: concord get|find <tag> [<tag> ...]\n";

// @implements s-c3vnno
// @implements s-j0dluj
// @implements s-esg32h
// @implements s-iprfr8
// @implements s-93ho05
// @implements s-682lab
// @implements s-vgzlxu
// @implements s-cggnr4
// @implements s-eqmhoh
// @implements s-z1scq2
// @implements s-o0s1t6
// #im-8c8cf751
// @tested-by #ut-lewqdo
// @tested-by #ut-w43yt4
// @tested-by #ut-axtyr6
// @tested-by #it-ndz32w
// @tested-by #ut-nhiudl
const fsId = ( sTag ) => "#" + sTag.replace( /^#/, "" );

const fzRetrieve = ( sCommand, vsArg, sRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( "usage: concord " + sCommand + " <tag> [<tag> ...]\n" );
    return 0;
  }
  if( vsArg.length === 0 || vsArg.some(( sTag ) => (
    sTag === "" || sTag.startsWith( "--" )
  ))){
    fWriteErr( sUsage );
    return 2;
  }
  const { aCache, sProblem } = faLookupIndex(
    sRoot, aDeps.faContextModel || undefined,
    aDeps.faTreeData || undefined
  );
  if( sProblem !== null ){
    fWriteErr( "concord " + sCommand + ": " + sProblem + "\n" );
    return 2;
  }
  const maById = new Map( aCache.vaById );
  const vaResult = vsArg.map(( sTag ) => {
    const sId = fsId( sTag );
    return { sId, vaEntry: maById.get( sId ) || [] };
  });
  const vaBad = vaResult.filter(( aResult ) => aResult.vaEntry.length !== 1 );
  if( vaBad.length > 0 ){
    fWriteErr( vaBad.map(( aResult ) => (
      "concord " + sCommand + ": " + aResult.sId + " "
      + ( aResult.vaEntry.length === 0 ? "does not resolve" : "is ambiguous" )
      + "\n"
    )).join( "" ));
    return 1;
  }
  const vaEntry = vaResult.map(( aResult ) => aResult.vaEntry[ 0 ]);
  if( sCommand === "find" ){
    fWrite( vaEntry.map(( aEntry ) => (
      aEntry.sId + " " + aEntry.sPath + ":L" + aEntry.nLine
      + "-L" + aEntry.nEndLine + "\n"
    )).join( "" ));
    return 0;
  }
  fWrite( vaEntry.map(( aEntry ) => (
    aEntry.sId + "\n" + aEntry.sText
    + ( aEntry.sText.endsWith( "\n" ) ? "" : "\n" ) + "\n"
  )).join( "" ));
  return 0;
};

const fzMain = ( vsArg, sRoot, fWrite, fWriteErr, aDeps = {}) => {
  const sCommand = vsArg[ 0 ];
  if( sCommand !== "get" && sCommand !== "find" ){
    fWriteErr( sUsage );
    return 2;
  }
  return fzRetrieve(
    sCommand, vsArg.slice( 1 ), sRoot, fWrite, fWriteErr, aDeps
  );
};

module.exports = {
  fzMain, fzRetrieve, faLookupIndex, fbFresh, faIndex, faMergeChangedFiles
};

// @implements s-j0dluj
// @implements s-esg32h
// #im-676b63d5
// @tested-by #ut-bvr22p
if( require.main === module ){
  process.exitCode = fzMain(
    process.argv.slice( 2 ), process.cwd(),
    ( sText ) => process.stdout.write( sText ),
    ( sText ) => process.stderr.write( sText )
  );
}
