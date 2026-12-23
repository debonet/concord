"use strict";

const reHtmlTagName = /[A-Za-z][\w:.-]*/y;
const reHtmlTagStart = /[A-Za-z]/;
const reHtmlDeclaration = /^<(?:!|\?|\/[A-Za-z])/;
const reHtmlDoctype = /^<!doctype/i;
const asHtmlTagRaw = new Set([ "script", "style" ]);
const sHtmlCommentOpen = "<!--";
const sHtmlCommentClose = "-->";
const freBodyStamped = ( sKind ) => new RegExp(
  "^@" + sKind + " +(s-[a-z0-9]{6}(?:@[0-9a-f]{7})?|[a-z]-[a-z0-9]{6}@[0-9a-f]{7})$"
);
const areBodyForKind = {
  implements: freBodyStamped( "implements" ),
  "tested-by": /^@tested-by +(\S+)$/,
  checks: freBodyStamped( "checks" ),
  follows: freBodyStamped( "follows" )
};
const areLooseForKind = {
  implements: /@implements\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
  "tested-by": /@tested-by\s+(\S+)/,
  checks: /@checks\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
  follows: /@follows\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/
};
const vsKindCodeReference = [ "implements", "tested-by", "checks" ];
const fsBlankedForRanges = ( sText, vtRange ) => {
  const vsChar = sText.split( "" );
  vtRange.forEach(([ nStart, nEnd ]) => {
    for( let n = nStart; n < nEnd; n++ ){
      if( vsChar[ n ] !== "\n" && vsChar[ n ] !== "\r" ){ vsChar[ n ] = " ";}
    }
  });
  return vsChar.join( "" );
};
const faAttributesForHtmlTag = ( sTag ) => {
  const maAttribute = new Map();
  let nAt = /^<[A-Za-z][\w:.-]*/.exec( sTag )[ 0 ].length;
  while( nAt < sTag.length ){
    while( nAt < sTag.length && /[\s/>]/.test( sTag[ nAt ] )){ nAt++;}
    if( nAt >= sTag.length ){ break;}
    const nName = nAt;
    while( nAt < sTag.length && !/[\s=/>]/.test( sTag[ nAt ] )){ nAt++;}
    if( nAt === nName ){ nAt++; continue;}
    const sName = sTag.slice( nName, nAt ).toLowerCase();
    while( /\s/.test( sTag[ nAt ] || "" )){ nAt++;}
    let sValue = "";
    if( sTag[ nAt ] === "=" ){
      nAt++;
      while( /\s/.test( sTag[ nAt ] || "" )){ nAt++;}
      const chQuote = sTag[ nAt ];
      if( chQuote === "\"" || chQuote === "'" ){
        const nValue = ++nAt;
        while( nAt < sTag.length && sTag[ nAt ] !== chQuote ){ nAt++;}
        sValue = sTag.slice( nValue, nAt );
        if( nAt < sTag.length ){ nAt++;}
      }
      else {
        const nValue = nAt;
        while( nAt < sTag.length && !/[\s>]/.test( sTag[ nAt ] )){ nAt++;}
        sValue = sTag.slice( nValue, nAt );
      }
    }
    if( !maAttribute.has( sName )){ maAttribute.set( sName, sValue );}
  }
  return maAttribute;
};

class HtmlScanner {
  constructor( sText ){
    this.sText = sText; this.sLower = sText.toLowerCase();
    this.vtComment = []; this.vtDoctype = []; this.vtTagStart = [];
  }
  fnAfter( sClose, n ){
    const nClose = this.sText.indexOf( sClose, n );
    return nClose < 0 ? this.sText.length : nClose + sClose.length;
  }
  fnComment( n ){
    const nEnd = this.fnAfter( sHtmlCommentClose, n + sHtmlCommentOpen.length );
    this.vtComment.push([ n, nEnd ]); return nEnd;
  }
  fnDeclaration( n ){
    const nEnd = this.fnAfter( ">", n );
    if( reHtmlDoctype.test( this.sText.slice( n, n + 9 ))){
      this.vtDoctype.push([ n, nEnd ]);
    }
    return nEnd;
  }
  // @implements s-1j5z4y
  // #im-54cc678d
  // @tested-by #it-lu8l5t
  // @tested-by #it-xo6bsa
  // @tested-by #it-ixeity
  // @tested-by #it-cj4jhz
  // @tested-by #ut-kdi3xm
  fnAfterRaw( sName, n ){
    let nClose = n;
    while(( nClose = this.sLower.indexOf( "</" + sName, nClose )) >= 0 ){
      const chAfterName = this.sText[ nClose + sName.length + 2 ];
      if( chAfterName === undefined || /[\s/>]/.test( chAfterName )){
        return nClose;
      }
      nClose += sName.length + 2;
    }
    return this.sText.length;
  }
  fnTag( n ){
    reHtmlTagName.lastIndex = n + 1;
    const sName = reHtmlTagName.exec( this.sText )[ 0 ].toLowerCase();
    let nAt = reHtmlTagName.lastIndex;
    while( nAt < this.sText.length && this.sText[ nAt ] !== ">" ){
      const ch = this.sText[ nAt ];
      nAt = ch === "\"" || ch === "'" ? this.fnAfter( ch, nAt + 1 ) : nAt + 1;
    }
    const nTagEnd = Math.min( nAt + 1, this.sText.length );
    this.vtTagStart.push([ n, nTagEnd ]);
    return asHtmlTagRaw.has( sName )
      ? this.fnAfterRaw( sName, nTagEnd ) : nTagEnd;
  }
  fnAt( n ){
    if( this.sText.startsWith( sHtmlCommentOpen, n )){ return this.fnComment( n );}
    if( reHtmlDeclaration.test( this.sText.slice( n, n + 3 ))){
      return this.fnDeclaration( n );
    }
    return reHtmlTagStart.test( this.sText[ n + 1 ] || "" )
      ? this.fnTag( n ) : n + 1;
  }
  // @implements s-2moieq
  // @implements s-37d7y5
  // #im-6c455139
  // @tested-by #it-slw7gw
  // @tested-by #it-820pnm
  // @tested-by #ut-twltqt
  // @tested-by #ut-5fj8e9
  fScan(){
    let n = this.sText.indexOf( "<" );
    while( n >= 0 ){ n = this.sText.indexOf( "<", this.fnAt( n ));}
    return this;
  }
}
const faHtmlForText = ( sText ) => new HtmlScanner( sText ).fScan();

const faDependenciesForHtml = ( sText ) => {
  const aHtml = faHtmlForText( sText );
  const vaDependency = [];
  for( const [ nStart, nEnd ] of aHtml.vtTagStart ){
    const sTagText = sText.slice( nStart, nEnd );
    const sTag = /^<([A-Za-z][\w:.-]*)/.exec( sTagText )[ 1 ].toLowerCase();
    if( sTag !== "script" && sTag !== "link" ){ continue;}
    const maAttribute = faAttributesForHtmlTag( sTagText );
    const sSpecifier = sTag === "script" ? maAttribute.get( "src" )
      : ( maAttribute.get( "rel" ) || "" ).toLowerCase().split( /\s+/ )
        .includes( "stylesheet" ) ? maAttribute.get( "href" ) : null;
    if( sSpecifier === undefined || sSpecifier === null ){ continue; }
    vaDependency.push({ sSpecifier,
      nLine: sText.slice( 0, nStart ).split( "\n" ).length,
      sKind: sTag === "script" ? "HTML script src" : "HTML stylesheet href"
    });
  }
  return { bParsed: true, vaDependency, vaUnexamined: [] };
};
const fnLineHeaderHtml = ( sText, aHtml ) => {
  const sMasked = fsBlankedForRanges(
    sText, aHtml.vtComment.concat( aHtml.vtDoctype )
  );
  const nLine = sMasked.split( "\n" ).findIndex(( sLine ) => sLine.trim() !== "");
  return nLine < 0 ? Infinity : nLine;
};
const fbHtmlClosed = ( sText, nStart, nEnd ) => (
  nEnd - sHtmlCommentClose.length >= nStart + sHtmlCommentOpen.length
  && sText.startsWith( sHtmlCommentClose, nEnd - sHtmlCommentClose.length )
);
const fCreate = ( f ) => ({
  sName: "html",
  // @implements s-nachij
  // @tested-by #it-8d97xl
  // @tested-by #it-7o6pof
  // @tested-by #ut-5n6q9g
  // #im-3d6ddcdb
  vsExtension: [ ".html", ".htm" ],
  // @implements s-uhmyhr
  // @implements s-2t4tbs
  // @tested-by #it-8d97xl
  // @tested-by #ut-apxkkt
  // #im-72f678fc
  vsTestSuffix: [],
  // @implements s-uhmyhr
  // #im-87a61f81
  // @tested-by #it-8d97xl
  // @tested-by #it-wndy41
  // @tested-by #ut-aabtof
  fbHasTestFiles: () => false,
  // @implements s-qb233y
  // #im-d3ca059c
  // @tested-by #it-8d97xl
  // @tested-by #it-ybyfyx
  // @tested-by #ut-eim20k
  faHeader: ( aSource ) => ({
    nLineCode: fnLineHeaderHtml( aSource.sText, faHtmlForText( aSource.sText )),
    nLineDoc: 0
  }),
  // @implements s-qwlue5
  // #im-f15a764e
  // @tested-by #it-8d97xl
  // @tested-by #ut-rkwkti
  faSource: () => ({ sMasked: "", asnComment: new Set() }),
  // @implements s-uhmyhr
  // @implements s-cn3oqp
  // @tested-by #it-8d97xl
  // @tested-by #it-5f6c0b
  // @tested-by #ut-izwplx
  // #im-a3644fea
  fvaTestUnit: () => [],
  // @implements s-5sx69i
  // #im-a1febec7
  // @tested-by #it-zkm850
  // @tested-by #it-nm1c9x
  // @tested-by #ut-j0hqls
  fvaNamedFunction: () => [],
  // @implements s-zsxa7g
  // @implements s-ytxfg0
  // #im-55be2828
  // @tested-by #it-mg9k2a
  // @tested-by #it-i0oug3
  // @tested-by #ut-0yp1ob
  fsNormal: ( sPath, sText ) => f.fsNormal(
    faHtmlForText( sText ).vtComment.reduceRight(
      ( s, [ nStart, nEnd ]) => s.slice( 0, nStart ) + s.slice( nEnd ), sText
    )
  ),
  // @implements s-jsskax
  // #im-adb387f4
  // @tested-by #it-slw7gw
  // @tested-by #ut-u79xzy
  fvsClass: ( sPath, sText ) => {
    const vsClass = new Array( sText.length ).fill( "c" );
    faHtmlForText( sText ).vtComment.forEach(([ nStart, nEnd ]) => {
      for( let n = nStart; n < nEnd; n++ ){ vsClass[ n ] = "m";}
    });
    return vsClass;
  },
  // @implements s-zney60
  // @tested-by #it-fxm9f7
  // @tested-by #it-rq6hum
  // @tested-by #it-vwhriu
  // @tested-by #ut-yy1u8a
  // #im-ce787c65
  fvaCodeReference: ( aFile ) => {
    const vaReference = fvaCommentForHtml( aFile.sText, f )
      .flatMap(( aComment ) => vsKindCodeReference.map(( sKind ) => (
        faDirectiveForHtml( aFile.sPath, aComment, sKind, f.fsPosix )
      ))).filter( Boolean );
    return typeof f.fvaMisplacedForFile === "function"
      ? vaReference.concat( f.fvaMisplacedForFile(
        aFile, fnLineHeaderHtml( aFile.sText, faHtmlForText( aFile.sText ))
      ))
      : vaReference;
  },
  // @implements s-g6sic0
  // @tested-by #it-tf1cdy
  // @tested-by #it-n0betx
  // @tested-by #it-k3cla2
  // @tested-by #it-v78b0q
  // @tested-by #ut-3cucap
  // @tested-by #ut-q9x1zc
  // #im-08e2f8c0
  fvaDependencies: ( aFile ) => faDependenciesForHtml( aFile.sText ),
  // @implements s-zney60
  // #im-de23ef82
  // @tested-by #it-fxm9f7
  // @tested-by #ut-2bprj0
  fvaFollows: ( aFile ) => fvaCommentForHtml( aFile.sText, f )
    .map(( aComment ) => faDirectiveForHtml(
      aFile.sPath, aComment, "follows", f.fsPosix
    )).filter( Boolean ).map(( aRef ) => ({
      sPath: aRef.sPath, nLine: aRef.nLine, sText: aRef.sText,
      bWell: aRef.bWell, sId: aRef.sTarget, sHash: aRef.sStamp
    })),
  ftComments: () => [ [], [] ],
  // @implements s-qwlue5
  // #im-57861bc1
  // @tested-by #it-8d97xl
  // @tested-by #it-usk3j3
  // @tested-by #ut-3gc1b5
  freCallWrapper: () => null,
  fbDirectiveGapLine: () => false
});
// @implements s-rh750h
// @implements s-xp3ei7
// @tested-by #it-tybit5
// @tested-by #ut-rrnv42
// #im-8c74e126
fCreate.sLanguageName = "html";
fCreate.vsExtension = [ ".html", ".htm" ];
// @implements s-5sx69i
// #im-55048453
// @tested-by #it-zkm850
// @tested-by #ut-md9bga
fCreate.fvaNamedFunctionForPath = () => [];
fCreate.faHtmlForText = faHtmlForText;
fCreate.faDependenciesForPath = faDependenciesForHtml;

// @implements s-2nnztd
// @implements s-x6hqft
// #im-1a74cf94
// @tested-by #ut-uzy3ll
const faCommentForHtml = ( sText, aPlace, tComment, f ) => {
  const [ nStart, nEnd ] = tComment;
  const nLine = f.fnLineAt( aPlace.vnLineStart, nStart );
  const sLine = aPlace.vsLine[ nLine ];
  const nCol = nStart - aPlace.vnLineStart[ nLine ];
  const bClosed = fbHtmlClosed( sText, nStart, nEnd );
  const bOneLine = bClosed && f.fnLineAt( aPlace.vnLineStart, nEnd - 1 ) === nLine;
  return {
    nLine,
    bHeader: nLine < aPlace.nLineHeader,
    bAlone: bOneLine && (sLine.slice( 0, nCol )
      + sLine.slice( nCol + nEnd - nStart )).trim() === "",
    sBody: sText.slice(nStart + sHtmlCommentOpen.length,
      bClosed ? nEnd - sHtmlCommentClose.length : nEnd).trim(),
    sText: sLine.trim()
  };
};
const fvaCommentForHtml = ( sText, f ) => {
  const aHtml = faHtmlForText( sText );
  const vsLine = sText.split( "\n" );
  const aPlace = {
    vsLine, vnLineStart: f.fvnLineStart( vsLine ),
    nLineHeader: fnLineHeaderHtml( sText, aHtml )
  };
  return aHtml.vtComment.map(( tComment ) => faCommentForHtml(
    sText, aPlace, tComment, f
  ));
};
fCreate.fvaCommentForHtml = fvaCommentForHtml;

// @implements s-zney60
// #im-63b40fe4
// @tested-by #ut-exphnw
const faDirectiveForHtml = ( sPath, aComment, sKind, fsPosix ) => {
  if( !aComment.sBody.startsWith( "@" + sKind )){ return null;}
  const vsLoose = aComment.sBody.match( areLooseForKind[ sKind ]);
  return {
    sPath: fsPosix( sPath ), nLine: aComment.nLine + 1, sKind,
    sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
    sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
    bWell: aComment.bAlone && areBodyForKind[ sKind ].test( aComment.sBody ),
    sText: aComment.sText
  };
};
fCreate.faDirectiveForHtml = faDirectiveForHtml;
module.exports = fCreate;
