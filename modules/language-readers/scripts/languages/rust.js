"use strict";

const { fsDirectiveLine, sDirectiveSentinel, sDirectiveSentinelPattern } = require(
  "../directive-comment-sentinel.js"
);

// @implements s-z6r8qu
// @implements s-p069rs
// @implements s-wut129
// @implements s-m7xrlq
// #im-a58a7149
// @tested-by #ut-ynnv84
// @tested-by #it-fifuae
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

// @implements s-1rur3q
// #im-ee375d32
// @tested-by #ut-xb8dip
// @tested-by #ut-cb1nq2
const faDependenciesForRust = ( sText ) => {
  const [ sMasked ] = ftMaskRust( sText );
  const vaDependency = [];
  const reModule = /\bmod\s+([A-Za-z_]\w*)\s*;/g;
  for( const aMatch of sMasked.matchAll( reModule )){
    vaDependency.push({
      sSpecifier: `./${aMatch[ 1 ]}`,
      nLine: sText.slice( 0, aMatch.index ).split( "\n" ).length,
      sKind: "Rust mod declaration"
    });
  }
  return { bParsed: true, vaDependency, vaUnexamined: [] };
};

// @implements s-5sx69i
// #im-0d069c2b
// @tested-by #it-zkm850
// @tested-by #ut-hvo0mc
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

// @implements s-n4r9dw
// @tested-by #it-fifuae
// @tested-by #ut-b5fv0a
// @tested-by #ut-gyuigs
// #im-c83a18da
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

// @implements s-wut129
// @implements s-zrjuk3
// @implements s-pyfix3
// #im-149bed52
// @tested-by #ut-5hxd9a
// @tested-by #it-fifuae
const fvaCodeReferenceForRust = ( aFile, f ) => {
  const [ sMasked, vnLineComment ] = ftMaskRust( aFile.sText );
  const vsLine = aFile.sText.split( "\n" );
  const vnLineStart = f.fvnLineStart( vsLine );
  const nLineCodeFound = sMasked.split( "\n" )
    .findIndex(( sLine ) => sLine.trim() !== "");
  const nLineCode = nLineCodeFound < 0 ? Infinity : nLineCodeFound;
  const vaDirective = [
    [ "implements", /^\s*@implements/, /@implements\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
      new RegExp( `^\\s*${sDirectiveSentinelPattern} @implements +(s-[a-z0-9]{6}(?:@[0-9a-f]{7})?|[a-z]-[a-z0-9]{6}@[0-9a-f]{7})\\s*$` ) ],
    [ "tested-by", /^\s*@tested-by/, /@tested-by\s+(\S+)/,
      new RegExp( `^\\s*${sDirectiveSentinelPattern} @tested-by +(\\S+)\\s*$` ) ],
    [ "checks", /^\s*@checks/, /@checks\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/,
      new RegExp( `^\\s*${sDirectiveSentinelPattern} @checks +(s-[a-z0-9]{6}(?:@[0-9a-f]{7})?|[a-z]-[a-z0-9]{6}@[0-9a-f]{7})\\s*$` ) ]
  ];
  return vnLineComment.flatMap(( nComment ) => {
    const nLine = f.fnLineAt( vnLineStart, nComment );
    const sLine = vsLine[ nLine ];
    const nColumn = nComment - vnLineStart[ nLine ];
    const sDirective = fsDirectiveLine( sLine, nColumn );
    const sAfter = sDirective.slice( nColumn + sDirectiveSentinel.length );
    return vaDirective.flatMap(([ sKind, reText, reLoose, reWell ]) => {
      if( !reText.test( sAfter )){ return [];}
      const vsLoose = sAfter.match( reLoose );
      return [{
        sPath: f.fsPosix( aFile.sPath ), nLine: nLine + 1, sKind,
        sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
        sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
        bWell: reWell.test( sDirective ), sText: sLine.trim()
      }];
    });
  }).concat( f.fvaMisplacedForFile( aFile, nLineCode ));
};

// @implements s-n4r9dw
// @implements s-3cyz1y
// @implements s-qi99eu
// @implements s-rkbz86
// @tested-by #it-fifuae
// @tested-by #it-xjngq2
// @tested-by #ut-44g54d
// #im-9166cc7d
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

const fCreate = ( f ) => ({
// @implements s-k9xdwy
// @tested-by #ut-stwpfx
// #im-954420ce
  sName: "rust",
// @implements s-jqqjjj
// @implements s-xp3ei7
// @tested-by #ut-vropj4
// #im-b5c4ed5f
  vsExtension: [ ".rs" ],
// @implements s-rdpnaf
// @implements s-2t4tbs
// @tested-by #ut-jgdx42
// #im-626363b6
  vsTestSuffix: [ "rs" ],
// @implements s-rdpnaf
// @implements s-2t4tbs
// @tested-by #ut-rq3h7k
// #im-fc83f33e
  fbHasTestFiles: () => true,
// @implements s-zrjuk3
// #im-97eec357
// @tested-by #ut-haump1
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
// @implements s-846yjd
// @implements s-cn3oqp
// @implements s-24nin4
// @implements s-ke7dcy
// #im-7a234c10
// @tested-by #ut-podf9s
  fvaTestUnit: ( aSource ) => fvaCallForRust( aSource, f.fnLineAt ),
  fvaNamedFunction: ( aFile ) => fvaNamedFunctionForRust( aFile.sText ),
  fInsertTestIdentity: ( sText, aCall, sId ) => sText.slice( 0, aCall.nStart )
    + `/* {#${sId}} */ ` + sText.slice( aCall.nStart ),
// @implements s-ytxfg0
// @implements s-1a9ecj
// @tested-by #ut-clb413
// #im-626b5829
  fsNormal: ( sPath, sText ) => f.fsCodeNormal( sText, fvsClassRust( sText )),
  fvsClass: ( sPath, sText ) => fvsClassRust( sText ),
  fvaCodeReference: ( aFile ) => fvaCodeReferenceForRust( aFile, f ),
  fvaDependencies: ( aFile ) => faDependenciesForRust( aFile.sText ),
  fvaFollows: ( aFile ) => f.fvaFollowsForCommentReader( aFile ),
  ftComments: ( aFile ) => {
    const [ , vnLine, vnBlock ] = ftMaskRust( aFile.sText );
    return [ vnLine, vnBlock ];
  },
// @implements s-k6leed
// @implements s-8tx2ob
// #im-44da9de6
// @tested-by #it-jmjp0o
// @tested-by #ut-8ul0zz
  freCallWrapper: () => null,
  fbDirectiveGapLine: ( sLine ) => /^\s*(?:#\[|\/\/\/|\/\/!)/.test( sLine )
});
// @implements s-rh750h
// @tested-by #ut-k3qxte
// #im-ddbf4e83
fCreate.sLanguageName = "rust";
fCreate.vsExtension = [ ".rs" ];
fCreate.ftMaskRust = ftMaskRust;
fCreate.fvsClassRust = fvsClassRust;
fCreate.fnRustBlockEnd = fnRustBlockEnd;
fCreate.fsMaskRustMacroTrees = fsMaskRustMacroTrees;
fCreate.fvaCallForRust = fvaCallForRust;
fCreate.fvaCodeReferenceForRust = fvaCodeReferenceForRust;
fCreate.fvaNamedFunctionForPath = ( sText ) => fvaNamedFunctionForRust( sText );
fCreate.faDependenciesForPath = faDependenciesForRust;
module.exports = fCreate;
