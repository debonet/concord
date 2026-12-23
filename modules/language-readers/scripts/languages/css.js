"use strict";

const fCreateJavaScript = require( "./javascript.js" );

class CssClassifier {
  constructor( sText ){
    this.sText = sText;
    this.vsClass = [];
    this.sState = "c";
    this.chQuote = null;
  }

  fnComment( n ){
    this.vsClass[ n ] = "m";
    if( this.sText.startsWith( "*/", n )){
      this.vsClass[ n + 1 ] = "m";
      this.sState = "c";
      return n + 1;
    }
    return n;
  }

  fnLiteral( n ){
    const ch = this.sText[ n ];
    this.vsClass[ n ] = "l";
    if( ch === "\\" ){
      this.vsClass[ n + 1 ] = "l";
      return n + 1;
    }
    if( ch === this.chQuote ){ this.sState = "c";}
    return n;
  }

  fnCode( n ){
    const ch = this.sText[ n ];
    if( this.sText.startsWith( "/*", n )){
      this.sState = "m";
      return this.fnComment( n );
    }
    this.vsClass[ n ] = "c";
    if( ch === "\"" || ch === "'" ){
      this.sState = "l";
      this.chQuote = ch;
    }
    return n;
  }

  fvsClass(){
    const afnForState = { c: "fnCode", m: "fnComment", l: "fnLiteral" };
    for( let n = 0; n < this.sText.length; n++ ){
      n = this[ afnForState[ this.sState ]]( n );
    }
    return this.vsClass;
  }
}

// @implements s-ovyl2e
// @tested-by #ut-l3sqy3
// #im-1fa31968
const fvnCommentCss = ( sText ) => {
  const vsClass = new CssClassifier( sText ).fvsClass();
  return Array.from( sText, ( ch, n ) => n ).filter(( n ) => (
    vsClass[ n ] === "m" && sText.startsWith( "/*", n )
    && ( n === 0 || vsClass[ n - 1 ] !== "m" || sText.slice( n - 2, n ) === "*/" )
  ));
};

// @implements s-py0bhu
// #im-c9b49171
// @tested-by #it-mi7j3q
// @tested-by #it-a1j4y9
// @tested-by #ut-uvrj89
const faDependenciesForCss = ( sText ) => {
  const vsClass = new CssClassifier( sText ).fvsClass();
  const vaDependency = [];
  const reImport = /@import\s+(?:url\(\s*)?(?:(["'])(.*?)\1|([^\s);]+))\s*\)?/gi;
  for( const aMatch of sText.matchAll( reImport )){
    if( vsClass[ aMatch.index ] !== "c" ){ continue; }
    const sSpecifier = aMatch[ 2 ] ?? aMatch[ 3 ];
    vaDependency.push({
      sSpecifier,
      nLine: sText.slice( 0, aMatch.index ).split( "\n" ).length,
      sKind: "CSS @import"
    });
  }
  return { bParsed: true, vaDependency, vaUnexamined: [] };
};

// @implements s-rv4wbq
// @implements s-v87gpm
// #im-24f93680
// @tested-by #ut-if90o9
const fvaCodeReferenceForCss = ( aFile, aJavaScript ) => {
  const vsLine = aFile.sText.split( "\n" );
  const snComment = new Set( fvnCommentCss( aFile.sText ));
  let nStart = 0;
  const sComments = vsLine.map(( sLine ) => {
    const nText = sLine.search( /\S/ );
    const bComment = nText >= 0 && snComment.has( nStart + nText );
    nStart += sLine.length + 1;
    return bComment ? sLine : " ".repeat( sLine.length );
  }).join( "\n" );
  return aJavaScript.fvaCodeReference({ ...aFile, sText: sComments });
};

// @implements s-k9xdwy
// @implements s-xp3ei7
// @implements s-2t4tbs
// @implements s-cn3oqp
// @tested-by #ut-ebhshn
// @tested-by #it-udjihm
// #im-216092dc
const fCreate = ( f ) => {
  const aJavaScript = fCreateJavaScript( f );
  return {
    sName: "css",
    vsExtension: [ ".css" ],
    vsTestSuffix: [],
    fbHasTestFiles: () => false,
    faHeader: () => ({ nLineCode: Infinity, nLineDoc: 0 }),
    faSource: ( sText ) => ({ sMasked: sText, asnComment: new Set() }),
    fvaTestUnit: () => [],
    // @implements s-5sx69i
    // #im-d6c60ff3
    // @tested-by #it-zkm850
    // @tested-by #ut-lwb6nt
    fvaNamedFunction: () => [],
    // @implements s-ytxfg0
    // @tested-by #ut-5zwrww
    // #im-d9a3e537
    fsNormal: ( sPath, sText ) => f.fsCodeNormal(
      sText, new CssClassifier( sText ).fvsClass()
    ),
    // @implements s-ytxfg0
    // @tested-by #ut-krjc9c
    // #im-c7e0fc12
    fvsClass: ( sPath, sText ) => new CssClassifier( sText ).fvsClass(),
    fvaCodeReference: ( aFile ) => fvaCodeReferenceForCss(
      aFile, aJavaScript
    ),
    // @implements s-py0bhu
    // @tested-by #ut-9nb0j2
    // #im-c585d8f0
    fvaDependencies: ( aFile ) => faDependenciesForCss( aFile.sText ),
    // @implements s-ovyl2e
    // @tested-by #ut-d008h4
    // @tested-by #ut-n9xwnw
    // #im-787012f7
    fvaFollows: ( aFile ) => aJavaScript.fvaFollows( aFile ),
    ftComments: ( aFile ) => [ [], fvnCommentCss( aFile.sText ) ],
    freCallWrapper: () => null,
    fbDirectiveGapLine: () => false
  };
};
// @implements s-rh750h
// @implements s-k9xdwy
// @tested-by #it-tybit5
// @tested-by #it-udjihm
// @tested-by #it-9m9cym
// @tested-by #ut-njg5sk
// #im-ffe00f04
fCreate.sLanguageName = "css";
fCreate.vsExtension = [ ".css" ];
// @implements s-5sx69i
// #im-a685a2d9
// @tested-by #it-zkm850
// @tested-by #ut-cm0g3k
fCreate.fvaNamedFunctionForPath = () => [];
fCreate.CssClassifier = CssClassifier;
fCreate.fvnCommentCss = fvnCommentCss;
fCreate.faDependenciesForPath = faDependenciesForCss;
module.exports = fCreate;
