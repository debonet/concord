"use strict";

// @implements s-z6r8qu@bc64f8c
// @implements s-p069rs@d53d867
// @implements s-wut129@714b56a
// @tested-by #t-fifuae
const ftMaskRust = ( sText ) => {
  const vch = sText.split( "" );
  const vnComment = [];
  const vnCommentBlock = [];
  const vtComment = [];
  const vtLiteral = [];
  const fBlank = ( n ) => {
    if( n < vch.length && vch[ n ] !== "\n" && vch[ n ] !== "\r" ){
      vch[ n ] = " ";
    }
  };
  const fBlankRange = ( nStart, nEnd ) => {
    for( let n = nStart; n < nEnd; n++ ){ fBlank( n );}
  };
  let n = 0;
  while( n < vch.length ){
    const sTail = sText.slice( n );
    const vsRaw = sTail.match( /^(?:br|r)(#*)"/ );
    if( vsRaw !== null ){
      const sClose = "\"" + vsRaw[ 1 ];
      const nClose = sText.indexOf( sClose, n + vsRaw[ 0 ].length );
      const nEnd = nClose < 0 ? vch.length : nClose + sClose.length;
      vtLiteral.push([ n, nEnd ]);
      fBlankRange( n, nEnd );
      n = nEnd;
      continue;
    }
    const sByteOrString = sText.startsWith( "b\"", n ) ? "\""
      : sText[ n ] === "\"" ? "\"" : null;
    if( sByteOrString !== null ){
      const nQuote = n + ( sText[ n ] === "b" ? 1 : 0 );
      let nEnd = nQuote + 1;
      while( nEnd < vch.length ){
        if( sText[ nEnd ] === "\\" ){ nEnd += 2; continue;}
        if( sText[ nEnd++ ] === "\"" ){ break;}
      }
      vtLiteral.push([ n, nEnd ]);
      fBlankRange( n, nEnd );
      n = nEnd;
      continue;
    }
    if( sText.startsWith( "//", n )){
      const bDoc = sText.startsWith( "///", n )
        || sText.startsWith( "//!", n );
      if( !bDoc ){ vnComment.push( n );}
      const nEnd = sText.indexOf( "\n", n );
      const nStop = nEnd < 0 ? vch.length : nEnd;
      vtComment.push([ n, nStop ]);
      fBlankRange( n, nStop );
      n = nStop;
      continue;
    }
    if( sText.startsWith( "/*", n )){
      const bDoc = sText.startsWith( "/**", n )
        || sText.startsWith( "/*!", n );
      if( !bDoc ){ vnCommentBlock.push( n );}
      let cDepth = 1;
      let nEnd = n + 2;
      while( nEnd < vch.length && cDepth > 0 ){
        if( sText.startsWith( "/*", nEnd )){ cDepth++; nEnd += 2;}
        else if( sText.startsWith( "*/", nEnd )){ cDepth--; nEnd += 2;}
        else{ nEnd++;}
      }
      vtComment.push([ n, nEnd ]);
      fBlankRange( n, nEnd );
      n = nEnd;
      continue;
    }
    if( sText[ n ] === "'" ){
      const vsChar = sText.slice( n ).match( /^'(?:\\.|[^'\\\n])'/ );
      if( vsChar !== null ){
        vtLiteral.push([ n, n + vsChar[ 0 ].length ]);
        fBlankRange( n, n + vsChar[ 0 ].length );
        n += vsChar[ 0 ].length;
        continue;
      }
    }
    n++;
  }
  return [ vch.join( "" ), vnComment, vnCommentBlock, {
    vtComment, vtLiteral
  }];
};

// @implements s-5sx69i@8713b08
// @tested-by #t-zkm850
const fvaNamedFunctionForRust = ( sText ) => {
  const [ sMasked ] = ftMaskRust( sText );
  const reFunction = /\bfn\s+([A-Za-z_]\w*)\s*(?:<[^;{}]*>)?\s*\(/g;
  const vaFunction = [];
  let aMatch;
  while(( aMatch = reFunction.exec( sMasked )) !== null ){
    let nParen = reFunction.lastIndex - 1, cParen = 1;
    while( nParen + 1 < sMasked.length && cParen > 0 ){
      const ch = sMasked[ ++nParen ];
      if( ch === "(" ){ cParen++;}
      else if( ch === ")" ){ cParen--;}
    }
    if( cParen !== 0 ){ continue;}
    const nOpen = sMasked.indexOf( "{", nParen + 1 );
    const nSemi = sMasked.indexOf( ";", nParen + 1 );
    if( nOpen < 0 || ( nSemi >= 0 && nSemi < nOpen )){ continue;}
    let nEnd = nOpen + 1, cBrace = 1;
    while( nEnd < sMasked.length && cBrace > 0 ){
      if( sMasked[ nEnd ] === "{" ){ cBrace++;}
      else if( sMasked[ nEnd ] === "}" ){ cBrace--;}
      nEnd++;
    }
    if( cBrace !== 0 ){ continue;}
    vaFunction.push({
      sName: aMatch[ 1 ], nStart: aMatch.index, nEnd,
      nStartLine: sText.slice( 0, aMatch.index ).split( "\n" ).length,
      nEndLine: sText.slice( 0, nEnd ).split( "\n" ).length
    });
  }
  return vaFunction;
};

// @implements s-k9xdwy@0bf1515
// @tested-by #t-fifuae
const fvsClassRust = ( sText ) => {
  const aRanges = ftMaskRust( sText )[ 3 ];
  const vsClass = new Array( sText.length ).fill( "c" );
  aRanges.vtComment.forEach(([ nStart, nEnd ]) => {
    for( let n = nStart; n < nEnd; n++ ){ vsClass[ n ] = "m";}
  });
  aRanges.vtLiteral.forEach(([ nStart, nEnd ]) => {
    for( let n = nStart; n < nEnd; n++ ){ vsClass[ n ] = "l";}
  });
  return vsClass;
};

// @implements s-n4r9dw@4bcc808
// @tested-by #t-fifuae
const fnRustBlockEnd = ( sMasked, nOpen ) => {
  let cDepth = 0;
  for( let n = nOpen; n < sMasked.length; n++ ){
    if( sMasked[ n ] === "{" ){ cDepth++;}
    else if( sMasked[ n ] === "}" && --cDepth === 0 ){ return n + 1;}
  }
  return sMasked.length;
};

const fsMaskRustMacroTrees = ( sMasked ) => {
  const vch = sMasked.split( "" );
  const reMacro = new RegExp(
    "\\b(?:macro_rules\\s*!\\s*[A-Za-z_]\\w*|"
      + "(?:[A-Za-z_]\\w*::)*[A-Za-z_]\\w*\\s*!)\\s*(\\{|\\(|\\[)",
    "g"
  );
  for( const vsMatch of sMasked.matchAll( reMacro )){
    const nOpen = vsMatch.index + vsMatch[ 0 ].length - 1;
    const sCloseFor = { "{": "}", "[": "]", "(": ")" };
    const vsClose = [ sCloseFor[ sMasked[ nOpen ] ] ];
    let nEnd = nOpen + 1;
    while( nEnd < sMasked.length && vsClose.length > 0 ){
      const ch = sMasked[ nEnd ];
      if( Object.hasOwn( sCloseFor, ch )){
        vsClose.push( sCloseFor[ ch ] );
      }
      else if( ch === vsClose[ vsClose.length - 1 ]){
        vsClose.pop();
      }
      nEnd++;
    }
    for( let n = nOpen; n < nEnd; n++ ){
      if( vch[ n ] !== "\n" && vch[ n ] !== "\r" ){ vch[ n ] = " ";}
    }
  }
  return vch.join( "" );
};

// @implements s-wut129@714b56a
// @implements s-zrjuk3@760428d
// @tested-by #t-fifuae
const fvaCodeReferenceForRust = ( aFile, f ) => {
  const [ sMasked, vnLineComment ] = ftMaskRust( aFile.sText );
  const vsLine = aFile.sText.split( "\n" );
  const vnLineStart = f.fvnLineStart( vsLine );
  const nLineCodeFound = sMasked.split( "\n" )
    .findIndex(( sLine ) => sLine.trim() !== "");
  const nLineCode = nLineCodeFound < 0 ? Infinity : nLineCodeFound;
  const vaDirective = [
    [ "implements", /^\s*@implements/, /@implements\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
      /^\s*\/\/ @implements +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\s*$/ ],
    [ "tested-by", /^\s*@tested-by/, /@tested-by\s+(\S+)/,
      /^\s*\/\/ @tested-by +(\S+)\s*$/ ],
    [ "checks", /^\s*@checks/, /@checks\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
      /^\s*\/\/ @checks +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\s*$/ ]
  ];
  return vnLineComment.flatMap(( nComment ) => {
    const nLine = f.fnLineAt( vnLineStart, nComment );
    const sLine = vsLine[ nLine ];
    const sAfter = sLine.slice( nComment - vnLineStart[ nLine ] + 2 );
    return vaDirective.flatMap(([ sKind, reText, reLoose, reWell ]) => {
      if( !reText.test( sAfter )){ return [];}
      const vsLoose = sAfter.match( reLoose );
      return [{
        sPath: f.fsPosix( aFile.sPath ), nLine: nLine + 1, sKind,
        sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
        sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
        bWell: reWell.test( sLine ), sText: sLine.trim()
      }];
    });
  }).concat( f.fvaMisplacedForFile( aFile, nLineCode ));
};

// @implements s-rdpnaf@73910e3
// @implements s-n4r9dw@4bcc808
// @tested-by #t-fifuae
// @tested-by #t-xjngq2
const fvaCallForRust = ( aSource, fnLineAt ) => {
  const fCall = ( sKind, sName, nStart, nAt ) => {
    const nEnd = fnRustBlockEnd(
      aSource.sMasked, aSource.sMasked.indexOf( "{", nAt )
    );
    return {
      sKind, sName, sBody: aSource.sText.slice( nStart, nEnd ), nStart, nEnd,
      nLine: fnLineAt( aSource.vnLineStart, nAt )
    };
  };
  const vaCall = [];
  const sItems = fsMaskRustMacroTrees( aSource.sMasked );
  const reModule = /\bmod\s+([A-Za-z_]\w*)\s*\{/g;
  for( const vsModule of sItems.matchAll( reModule )){
    const nOpen = vsModule.index + vsModule[ 0 ].lastIndexOf( "{" );
    vaCall.push( fCall( "describe", vsModule[ 1 ], vsModule.index, nOpen ));
  }
  const reTestAttr = /#\[\s*(?:[A-Za-z_]\w*\s*::\s*)*test\s*\]/g;
  for( const vsAttr of sItems.matchAll( reTestAttr )){
    const nAfterAttr = vsAttr.index + vsAttr[ 0 ].length;
    const vsFn = sItems.slice( nAfterAttr )
      .match( /^\s*(?:#\[[^\]\n]*\]\s*)*(?:(?:async|unsafe)\s+)*fn\s+([A-Za-z_]\w*)\s*\(/ );
    if( vsFn === null ){ continue;}
    const nFn = nAfterAttr + vsFn[ 0 ].search( /\bfn\s/ );
    const nName = nAfterAttr + vsFn[ 0 ].indexOf( vsFn[ 1 ]);
    vaCall.push( fCall( "test", vsFn[ 1 ], nFn, nName ));
  }
  return vaCall.sort(( aA, aB ) => aA.nStart - aB.nStart );
};

// @implements s-k9xdwy@0bf1515
// @tested-by #t-fifuae
// @tested-by #t-xjngq2
const fCreate = ( f ) => ({
  sName: "rust",
  // @implements s-jqqjjj@cfe7b54
  vsExtension: [ ".rs" ],
  // @implements s-rdpnaf@73910e3
  vsTestSuffix: [ "rs" ],
  // @implements s-rdpnaf@73910e3
  fbHasTestFiles: () => true,
  // @implements s-zrjuk3@760428d
  faHeader: ( aSource ) => {
    const nFound = aSource.vsLineMasked.findIndex(( sLine ) => sLine.trim() !== "");
    return {
      nLineCode: nFound < 0 ? aSource.vsLine.length : nFound,
      nLineDoc: 0
    };
  },
  faSource: ( sText ) => {
    const [ sMasked, vnLine, vnBlock ] = ftMaskRust( sText );
    return { sMasked, asnComment: new Set( vnLine.concat( vnBlock )) };
  },
  // @implements s-rdpnaf@73910e3
  fvaTestUnit: ( aSource ) => fvaCallForRust( aSource, f.fnLineAt ),
  fvaNamedFunction: ( aFile ) => fvaNamedFunctionForRust( aFile.sText ),
  fInsertTestIdentity: ( sText, aCall, sId ) => sText.slice( 0, aCall.nStart )
    + `/* {#${sId}} */ ` + sText.slice( aCall.nStart ),
  fsNormal: ( sPath, sText ) => f.fsCodeNormal( sText, fvsClassRust( sText )),
  fvsClass: ( sPath, sText ) => fvsClassRust( sText ),
  fvaCodeReference: ( aFile ) => fvaCodeReferenceForRust( aFile, f ),
  fvaFollows: ( aFile ) => f.fvaFollowsForCommentReader( aFile ),
  ftComments: ( aFile ) => {
    const [ , vnLine, vnBlock ] = ftMaskRust( aFile.sText );
    return [ vnLine, vnBlock ];
  },
  // @implements s-k6leed@80135a4
  freCallWrapper: () => null,
  fbDirectiveGapLine: ( sLine ) => /^\s*(?:#\[|\/\/\/|\/\/!)/.test( sLine )
});
// @implements s-rh750h@cc70238
// @tested-by #t-tybit5
fCreate.sLanguageName = "rust";
fCreate.vsExtension = [ ".rs" ];
fCreate.ftMaskRust = ftMaskRust;
fCreate.fvsClassRust = fvsClassRust;
fCreate.fnRustBlockEnd = fnRustBlockEnd;
fCreate.fvaCallForRust = fvaCallForRust;
fCreate.fvaCodeReferenceForRust = fvaCodeReferenceForRust;
fCreate.fvaNamedFunctionForPath = ( sText ) => fvaNamedFunctionForRust( sText );
module.exports = fCreate;
