"use strict";

const babelParser = require( "@babel/parser" );
const asWordBeforeRegex = new Set([
  "return", "typeof", "case", "in", "of", "void", "delete", "instanceof",
  "new", "throw", "yield", "await", "else", "do"
]);
const asControlHeader = new Set([ "if", "while", "for", "with", "switch", "catch" ]);
const asTypeJsxTag = new Set([
  "JSXOpeningElement", "JSXClosingElement",
  "JSXOpeningFragment", "JSXClosingFragment"
]);
const asTypeJsxHole = new Set([
  "JSXExpressionContainer", "JSXSpreadAttribute", "JSXSpreadChild"
]);
const asKeyUnvisited = new Set([ "loc", "tokens", "comments" ]);
const asClassForJsx = { t: "c", j: "j", s: "l" };
const asStateComment = new Set([ "fnLine", "fnBlock" ]);
// @implements s-9guyrl
// #im-1ed04a48
// @tested-by #ut-uevt7a
// @tested-by #it-nynzyr
const reFileJsx = /\.(?:jsx|tsx)$/;
const reSpacePlus = /\s*\+\s*/y;
const reCallTest = new RegExp(
  "(?<![\\w$.])(describe|test|it)(?:\\.(?:only|skip|concurrent|failing))*"
  + "(\\.each)?(?=\\s*[(`])", "g"
);
const reCharWord = /[\p{L}\p{N}_$]/u;
const reCharSpace = /\s/;
const reFileShebang = /\.(?:[cm]?js|jsx|tsx?)$/;
const reDocblock = /\/\*\*[\s\S]*?\*\//g;
const reJestDocblock = /@jest-environment/;
// @implements s-pjx54j
// @tested-by #ut-wa97jj
// @tested-by #it-4jjeby
// @tested-by #it-ydgeyx
// @tested-by #it-cevpbb
// @tested-by #it-6mpza7
// #im-a4ca8b8d
const reWrapperText = /^\s*@test-wrapper +([A-Za-z_$][\w$]*)\s*$/;

// @implements s-ovyl2e
// #im-dd51c2fa
// @tested-by #ut-ap0yzl
// @tested-by #ut-zm74mw
class SourceMasker {
  constructor( sText ){
    this.vch = sText.split( "" );
    this.vnComment = [];
    this.vnCommentBlock = [];
    this.vcBrace = [];
    this.sState = "fnCode";
    this.chQuote = null;
    this.nQuote = -1;
    this.bClass = false;
  }
  fBlank( n ){
    if( n < this.vch.length && this.vch[ n ] !== "\n" ){ this.vch[ n ] = " ";}
  }
  fnComment( n, chNext ){
    ( chNext === "/" ? this.vnComment : this.vnCommentBlock ).push( n );
    this.sState = chNext === "/" ? "fnLine" : "fnBlock";
    this.fBlank( n ); this.fBlank( n + 1 );
    return n + 1;
  }
  fBrace( ch ){
    const nTop = this.vcBrace.length - 1;
    if( nTop < 0 ){ return;}
    if( ch === "{" ){ this.vcBrace[ nTop ]++;}
    else if( this.vcBrace[ nTop ] > 0 ){ this.vcBrace[ nTop ]--;}
    else{ this.vcBrace.pop(); this.sState = "fnTemplate";}
  }
  fbRegexAt( n ){
    let nPrev = n - 1;
    while( nPrev >= 0 && /\s/.test( this.vch[ nPrev ])){ nPrev--;}
    if( nPrev < 0 ){ return true;}
    if( !/[\w$]/.test( this.vch[ nPrev ])){
      if( this.vch[ nPrev ] === ")" ){
        let nDepth = 0;
        for( let nOpen = nPrev; nOpen >= 0; nOpen-- ){
          if( this.vch[ nOpen ] === ")" ){ nDepth++;}
          else if( this.vch[ nOpen ] === "(" && --nDepth === 0 ){
            let nWordEnd = nOpen - 1;
            while( nWordEnd >= 0 && /\s/.test( this.vch[ nWordEnd ])){
              nWordEnd--;
            }
            let nWordStart = nWordEnd;
            while( nWordStart >= 0 && /[\w$]/.test( this.vch[ nWordStart ])){
              nWordStart--;
            }
            if( asControlHeader.has(
              this.vch.slice( nWordStart + 1, nWordEnd + 1 ).join( "" )
            )){
              return true;
            }
            break;
          }
        }
      }
      return !/[)\]}"'`]/.test( this.vch[ nPrev ]);
    }
    let nWord = nPrev;
    while( nWord >= 0 && /[\w$]/.test( this.vch[ nWord ])){ nWord--;}
    return asWordBeforeRegex.has(
      this.vch.slice( nWord + 1, nPrev + 1 ).join( "" )
    );
  }
  fnRegex( n ){
    const ch = this.vch[ n ];
    if( ch === "\n" || ( ch === "/" && !this.bClass )){
      this.sState = "fnCode"; return n;
    }
    if( ch === "[" ){ this.bClass = true;}
    else if( ch === "]" ){ this.bClass = false;}
    return this.fnEscape( n );
  }
  fnCode( n ){
    const ch = this.vch[ n ], chNext = this.vch[ n + 1 ];
    if( ch === "/" && ( chNext === "/" || chNext === "*" )){
      return this.fnComment( n, chNext );
    }
    if( ch === "/" && this.fbRegexAt( n )){
      this.sState = "fnRegex"; this.bClass = false;
    }
    else if( ch === "\"" || ch === "'" ){
      this.sState = "fnQuote"; this.chQuote = ch; this.nQuote = n;
    }
    else if( ch === "`" ){ this.sState = "fnTemplate";}
    else if( ch === "{" || ch === "}" ){ this.fBrace( ch );}
    return n;
  }
  fnLine( n ){
    if( this.vch[ n ] === "\n" ){ this.sState = "fnCode";}
    else{ this.fBlank( n );}
    return n;
  }
  fnBlock( n ){
    const bClose = this.vch[ n ] === "*" && this.vch[ n + 1 ] === "/";
    this.fBlank( n );
    if( !bClose ){ return n;}
    this.fBlank( n + 1 ); this.sState = "fnCode";
    return n + 1;
  }
  fnEscape( n ){
    const bEscape = this.vch[ n ] === "\\";
    this.fBlank( n );
    if( !bEscape ){ return n;}
    this.fBlank( n + 1 );
    return n + 1;
  }
  fnQuote( n ){
    const ch = this.vch[ n ];
    if( ch === "\n" ){ this.fBlank( this.nQuote );}
    if( ch === "\n" || ch === this.chQuote ){
      this.sState = "fnCode"; return n;
    }
    return this.fnEscape( n );
  }
  fnTemplate( n ){
    const ch = this.vch[ n ];
    if( ch === "`" ){ this.sState = "fnCode"; return n;}
    if( ch === "$" && this.vch[ n + 1 ] === "{" ){
      this.fBlank( n ); this.vcBrace.push( 0 );
      this.sState = "fnCode"; return n + 1;
    }
    return this.fnEscape( n );
  }
  ft(){
    for( let n = 0; n < this.vch.length; n++ ){ n = this[ this.sState ]( n );}
    return [ this.vch.join( "" ), new Set( this.vnComment ), this.vnCommentBlock ];
  }
}

const ftMaskForSource = ( sText ) => new SourceMasker( sText ).ft();
// @implements s-lwbls1
// @implements s-z7g07z
// #im-0cc87baa
// @tested-by #it-nynzyr
// @tested-by #ut-hh0fvc
const ftRangeJsx = ( x, xParent ) => {
  if( asTypeJsxTag.has( x.type )){ return [ x.start, x.end, "t" ];}
  if( x.type === "JSXText" ){ return [ x.start, x.end, "j" ];}
  if( x.type === "StringLiteral" && xParent !== null
    && xParent.type === "JSXAttribute" ){
    return [ x.start, x.end, "s" ];
  }
  return asTypeJsxHole.has( x.type ) ? [ x.start + 1, x.end - 1, null ] : null;
};
// @implements s-lwbls1
// #im-377df98c
// @tested-by #it-nynzyr
// @tested-by #it-9ok43a
// @tested-by #it-xh647t
// @tested-by #it-xp5e8z
// @tested-by #it-ujn3u0
// @tested-by #ut-eqbjh9
class SyntaxCollector {
  constructor(){ this.vtJsx = []; }
  fNode( x, xParent ){
    const tJsx = ftRangeJsx( x, xParent );
    if( tJsx !== null ){ this.vtJsx.push( tJsx );}
  }
  fVisit( x, xParent ){
    if( x === null || typeof x !== "object" ){ return;}
    if( Array.isArray( x )){ x.forEach(( xItem ) => this.fVisit( xItem, xParent )); return;}
    const bNode = typeof x.type === "string";
    if( bNode ){ this.fNode( x, xParent );}
    Object.keys( x ).filter(( sKey ) => !asKeyUnvisited.has( sKey ))
      .forEach(( sKey ) => this.fVisit( x[ sKey ], bNode ? x : xParent ));
  }
}
// @implements s-5b1pwd
// @implements s-9guyrl
// @implements s-nl54ky
// @tested-by #it-nynzyr
// @tested-by #ut-913m9m
// #im-63bc3e38
const faProgramForPath = ( sText, sPath ) => {
  const vsPlugin = reFileJsx.test( sPath ) ? [ "jsx" ] : [];
  if( vsPlugin.length === 0 ){ return null;}
  try{
    return babelParser.parse( sText, {
      sourceType: "unambiguous", errorRecovery: true, plugins: vsPlugin
    }).program;
  } catch( xErr ){ return null;}
};

// @implements s-0fwl0f
// #im-ecee2e1a
// @tested-by #ut-vuzcv7
const faDependenciesForProgram = ( aProgram ) => {
  const vaDependency = [], vaUnexamined = [];
  const fSource = ( x, sKind ) => {
    if( x?.type === "StringLiteral" ){
      vaDependency.push({ sSpecifier: x.value, nLine: x.loc.start.line, sKind });
    } else{
      vaUnexamined.push({
        nLine: x?.loc?.start.line || 1,
        sReason: `${sKind} uses a computed or non-string path`
      });
    }
  };
  const fVisit = ( x ) => {
    if( x === null || typeof x !== "object" ){ return; }
    if( Array.isArray( x )){ x.forEach( fVisit ); return; }
    if( x.type === "ImportDeclaration" || x.type === "ExportAllDeclaration"
      || x.type === "ExportNamedDeclaration"
    ){
      if( x.source ){ fSource( x.source, x.type ); }
    } else if( x.type === "ImportExpression" ){
      fSource( x.source, "dynamic import" );
    } else if( x.type === "CallExpression"
      && ( x.callee?.type === "Import"
        || ( x.callee?.type === "Identifier" && x.callee.name === "require" ))
    ){
      fSource( x.arguments?.[ 0 ], x.callee.type === "Import" ? "dynamic import" : "require" );
    }
    Object.keys( x ).filter(( sKey ) => !asKeyUnvisited.has( sKey )
      && sKey !== "loc" && sKey !== "start" && sKey !== "end"
    ).forEach(( sKey ) => fVisit( x[ sKey ] ));
  };
  fVisit( aProgram );
  return { bParsed: true, vaDependency, vaUnexamined };
};

// @implements s-0fwl0f
// @tested-by #ut-atmhrq
// #im-4df31d19
const faDependenciesForJavaScript = ( sText, sPath ) => {
  try{
    const aProgram = babelParser.parse( sText, {
      sourceType: "unambiguous", errorRecovery: true,
      plugins: reFileJsx.test( sPath ) ? [ "jsx" ] : []
    }).program;
    return faDependenciesForProgram( aProgram );
  } catch( e ){
    return { bParsed: false, vaDependency: [], vaUnexamined: [{
      nLine: 1, sReason: `could not parse ${sPath}: ${e.message}`
    }] };
  }
};

// @implements s-5sx69i
// #im-72223c77
// @tested-by #it-zkm850
// @tested-by #ut-7t8p4k
// @tested-by #ut-79af8g
const fsNamedFunctionKey = ( aKey ) => {
  if( aKey === null || aKey === undefined ){ return null;}
  if( aKey.type === "Identifier" || aKey.type === "PrivateName" ){
    return aKey.name || aKey.id?.name || null;
  }
  return typeof aKey.value === "string" || typeof aKey.value === "number"
    ? String( aKey.value ) : null;
};

const fsNamedFunctionForNode = ( x, xParent ) => {
  if( x.type === "FunctionDeclaration" || x.type === "FunctionExpression" ){
    return x.id?.name
      || ( xParent?.type === "VariableDeclarator"
        ? fsNamedFunctionKey( xParent.id ) : null )
      || ( xParent?.type === "AssignmentExpression"
        ? fsNamedFunctionKey( xParent.left ) : null )
      || ( [ "ObjectProperty", "ClassProperty", "ClassPrivateProperty" ]
        .includes( xParent?.type ) ? fsNamedFunctionKey( xParent.key ) : null );
  }
  if( x.type === "ArrowFunctionExpression" ){
    return ( xParent?.type === "VariableDeclarator"
      ? fsNamedFunctionKey( xParent.id ) : null )
      || ( xParent?.type === "AssignmentExpression"
        ? fsNamedFunctionKey( xParent.left ) : null )
      || ( [ "ObjectProperty", "ClassProperty", "ClassPrivateProperty" ]
        .includes( xParent?.type ) ? fsNamedFunctionKey( xParent.key ) : null );
  }
  if( [ "ClassMethod", "ClassPrivateMethod", "ObjectMethod" ]
    .includes( x.type ) ){
    return fsNamedFunctionKey( x.key );
  }
  return null;
};

const fvaNamedFunctionForProgram = ( aProgram ) => {
  if( aProgram === null || typeof aProgram !== "object" ){ return [];}
  const vaFunction = [];
  const fVisit = ( x, xParent = null ) => {
    if( x === null || typeof x !== "object" ){ return;}
    if( Array.isArray( x )){ x.forEach(( xItem ) => fVisit( xItem, xParent )); return;}
    if( typeof x.type === "string" ){
      const sName = fsNamedFunctionForNode( x, xParent );
      if( sName && x.loc?.start?.line && x.loc?.end?.line ){
        vaFunction.push({ sName, nStart: x.start, nEnd: x.end,
          nStartLine: x.loc.start.line, nEndLine: x.loc.end.line });
      }
      Object.keys( x ).filter(( sKey ) => !asKeyUnvisited.has( sKey ))
        .forEach(( sKey ) => fVisit( x[ sKey ], x ));
      return;
    }
    Object.keys( x ).forEach(( sKey ) => fVisit( x[ sKey ], xParent ));
  };
  fVisit( aProgram );
  return vaFunction.sort(( aA, aB ) => aA.nStart - aB.nStart
    || aB.nEnd - aA.nEnd );
};

const fvaNamedFunctionForJavaScript = ( sText, sPath ) => {
  try{
    return fvaNamedFunctionForProgram( babelParser.parse( sText, {
      sourceType: "unambiguous", errorRecovery: true,
      plugins: reFileJsx.test( sPath ) ? [ "jsx" ] : []
    }).program );
  } catch( xErr ){ return [];}
};
// @implements s-lwbls1
// #im-d694f637
// @tested-by #it-nynzyr
// @tested-by #ut-hpq6g3
const fsBlankedForRanges = ( sText, vtRange ) => {
  const vsChar = sText.split( "" );
  vtRange.forEach(([ nStart, nEnd ]) => {
    for( let n = nStart; n < nEnd; n++ ){
      if( vsChar[ n ] !== "\n" && vsChar[ n ] !== "\r" ){ vsChar[ n ] = " ";}
    }
  });
  return vsChar.join( "" );
};
// @implements s-lwbls1
// #im-086513fb
// @tested-by #it-nynzyr
// @tested-by #ut-4942s7
const fvsKindForJsx = ( cChar, vtJsx ) => {
  const vsKind = new Array( cChar ).fill( null );
  vtJsx.forEach(([ nStart, nEnd, sKind ]) => {
    for( let n = nStart; n < nEnd; n++ ){ vsKind[ n ] = sKind;}
  });
  return vsKind;
};
// @implements s-lwbls1
// @implements s-9guyrl
// #im-c1934692
// @tested-by #it-nynzyr
// @tested-by #it-xh647t
// @tested-by #it-9ok43a
// @tested-by #it-xp5e8z
// @tested-by #it-ujn3u0
// @tested-by #ut-y9igdd
const faReadingForPath = ( sText, sPath ) => {
  const aProgram = faProgramForPath( sText, sPath );
  if( aProgram === null ){ return { sSource: sText, sBlanked: sText, vsJsx: null };}
  const collector = new SyntaxCollector();
  collector.fVisit( aProgram, null );
  const sSource = sText;
  const vsJsx = fvsKindForJsx( sText.length, collector.vtJsx );
  const sBlanked = sSource.split( "" ).map(( ch, n ) => (
    vsJsx[ n ] === null || ch === "\n" || ch === "\r" ? ch : " "
  )).join( "" );
  return { sSource, sBlanked, vsJsx };
};
// @implements s-6t6hbx
// #im-7832f366
// @tested-by #ut-4ai3t2
class SourceClassifier {
  constructor( sText ){
    this.aMasker = new SourceMasker( sText );
  }
  fvsClass(){
    const aMasker = this.aMasker, vsClass = [];
    for( let n = 0; n < aMasker.vch.length; n++ ){
      const sState = aMasker.sState;
      const nNext = aMasker[ sState ]( n );
      const sClass = asStateComment.has( sState ) ? "m"
        : sState !== "fnCode" ? "l"
        : asStateComment.has( aMasker.sState ) ? "m" : "c";
      for( let nStep = n; nStep <= nNext; nStep++ ){ vsClass[ nStep ] = sClass;}
      n = nNext;
    }
    return vsClass;
  }
}

const fvsClassForReading = ( aReading ) => {
  const vsClass = new SourceClassifier( aReading.sBlanked ).fvsClass();
  return aReading.vsJsx === null
    ? vsClass
    : vsClass.map(( sClass, n ) => (
      aReading.vsJsx[ n ] === null || aReading.vsJsx[ n ] === undefined
        ? sClass : asClassForJsx[ aReading.vsJsx[ n ]]
    ));
};

const fvaCodeReferenceForJavaScript = ( aFile, f ) => {
  const vsLine = aFile.sText.split( "\n" );
  const vaRef = [];
  const [ , asnComment, vnCommentBlock ] = ftMaskForSource( aFile.sText );
  const vnCommentLine = Array.from( asnComment );
  let nCommentLine = 0, nCommentBlock = 0, nOffset = 0;
  let bHeader = true, nLineHeaderEnd = Infinity;
  const vaDirective = [
    [ "implements", f.reImplementsText, f.reImplementsLine, f.reImplementsLoose ],
    [ "tested-by", f.reTestedByText, f.reTestedByLine, f.reTestedByLoose ],
    [ "checks", f.reChecksText, f.reChecksLine, f.reChecksLoose ]
  ];
  vsLine.forEach(( sLine, n ) => {
    const sTrim = sLine.trim();
    const nLineEnd = nOffset + sLine.length;
    const vaComment = [];
    while( nCommentLine < vnCommentLine.length
      && vnCommentLine[ nCommentLine ] < nOffset ){
      nCommentLine++;
    }
    while( nCommentLine < vnCommentLine.length
      && vnCommentLine[ nCommentLine ] < nLineEnd ){
      vaComment.push([ vnCommentLine[ nCommentLine++ ], "line" ]);
    }
    while( nCommentBlock < vnCommentBlock.length
      && vnCommentBlock[ nCommentBlock ] < nOffset ){
      nCommentBlock++;
    }
    while( nCommentBlock < vnCommentBlock.length
      && vnCommentBlock[ nCommentBlock ] < nLineEnd ){
      vaComment.push([ vnCommentBlock[ nCommentBlock++ ], "block" ]);
    }
    vaComment.sort(( aA, aB ) => aA[ 0 ] - aB[ 0 ]);
    if( bHeader ){
      const bShebang = n === 0 && reFileShebang.test( aFile.sPath )
        && sTrim.startsWith( "#!" );
      const bComment = sTrim === "" || sTrim.startsWith( "//" )
        || sTrim.startsWith( "/*" ) || sTrim.startsWith( "*" )
        || sTrim.startsWith( "*/" ) || bShebang;
      if( !bComment ){ bHeader = false; nLineHeaderEnd = n;}
    }
    vaComment.forEach(([ nComment, sType ]) => {
      const nLocal = nComment - nOffset;
      if( nLocal !== sLine.search( /\S/ )){ return;}
      const nClose = sType === "block"
        ? sLine.indexOf( "*/", nLocal + 2 ) : -1;
      if( sType === "block" && (
        nLocal !== sLine.search( /\S/ )
      )){ return;}
      const sComment = sType === "line" ? sLine.slice( nLocal + 2 )
        : sLine.slice( nLocal + 2, nClose < 0 ? undefined : nClose );
      vaDirective.forEach(([ sKind, reText, reWell, reLoose ]) => {
        if( !reText.test( sComment )){ return;}
        const vsWell = sLine.match( reWell ) || sLine.match(
          new RegExp( "^\\s*/\\* *@" + sKind + " +([^*]+) *\\*/\\s*$" )
        );
        const vsLoose = sComment.match( reLoose );
        vaRef.push({
          sPath: f.fsPosix( aFile.sPath ), nLine: n + 1, sKind,
          sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
          sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
          bWell: vsWell !== null, sText: sLine.trim()
        });
      });
    });
    nOffset += sLine.length + 1;
  });
  return vaRef.concat( f.fvaMisplacedForFile( aFile, nLineHeaderEnd ));
};

const freCallForWrapper = ( vsWrapper ) => {
  // @implements s-pjx54j
  // @tested-by #it-4jjeby
  // @tested-by #it-80opte
  // @tested-by #it-ydgeyx
  // @tested-by #it-cevpbb
  // @tested-by #it-fz4l61
  // @tested-by #it-jrff5w
  // @tested-by #ut-1doxwd
  // #im-2c40bb16
  return vsWrapper.length === 0 ? null : new RegExp(
    "(?<![\\w$.])(" + vsWrapper.map(( s ) => s.replace( /\$/g, "\\$" ))
      .join( "|" ) + ")(?=\\s*\\()", "g"
  );
};
const freCallWrapper = ( aSource, aHeader, f ) => {
  const vsWrapper = Array.from( aSource.asnComment )
    .map(( nComment ) => f.ftCommentAt( aSource, nComment ))
    .filter(([ nLine ]) => nLine < aHeader.nLineCode && nLine >= aHeader.nLineDoc )
    .map(( tComment ) => tComment[ 2 ].match( reWrapperText ))
    .filter( Boolean )
    .map(( vsGroup ) => vsGroup[ 1 ]);
  return freCallForWrapper( Array.from( new Set( vsWrapper )));
};
const faHeaderForJavaScript = ( aSource, f ) => {
  // @implements s-uuemtd
  // #im-399ae3bb
  // @tested-by #ut-qyo87z
  // @tested-by #ut-z4vrzu
  const nFound = aSource.vsLineMasked.findIndex(( sLine ) => sLine.trim() !== "");
  const nLineCode = nFound < 0 ? aSource.vsLine.length : nFound;
  const sHeader = aSource.sText.slice( 0, aSource.vnLineStart[ nLineCode ]);
  const vsGroup = Array.from( sHeader.matchAll( reDocblock ))
    .filter(( vs ) => reJestDocblock.test( vs[ 0 ]));
  if( vsGroup.length === 0 ){ return { nLineCode, nLineDoc: 0 };}
  const vsLast = vsGroup[ vsGroup.length - 1 ];
  return {
    nLineCode,
    nLineDoc: 1 + f.fnLineAt(
      aSource.vnLineStart, vsLast.index + vsLast[ 0 ].length
    )
  };
};

const fCreate = ( f ) => ({
  // @implements s-dnog08
  // @implements s-k9xdwy
  // @implements s-xp3ei7
  // @implements s-2t4tbs
  // @implements s-1lzwxr
  // #im-9a4b0508
  // @tested-by #it-co7hbp
  // @tested-by #it-ybezs2
  // @tested-by #it-dkevq4
  // @tested-by #ut-54xf24
  sName: "javascript",
  vsExtension: [ ".js", ".mjs", ".cjs", ".jsx" ],
  vsTestSuffix: [ "js", "mjs", "cjs", "jsx" ],
  fbHasTestFiles: () => true,
  faHeader: ( aSource ) => faHeaderForJavaScript( aSource, f ),
  faSource: ( sText, sPath ) => {
    const aReading = faReadingForPath( sText, sPath );
    const [ sMasked, asnComment ] = ftMaskForSource( aReading.sBlanked );
    return { sMasked, asnComment };
  },
  // @implements s-8xr9d5
  // @implements s-cn3oqp
  // @implements s-24nin4
  // @implements s-0nmcwv
  // @tested-by #it-80opte
  // @tested-by #ut-0x2hvm
  // @tested-by #ut-t112kl
  // #im-c21395db
  fvaTestUnit: ( aSource ) => f.fvaCallForRe(
    aSource, reCallTest, false
  ).concat( aSource.reCallWrapper === null ? []
    : f.fvaCallForRe( aSource, aSource.reCallWrapper, true )
  ).sort(( aA, aB ) => aA.nStart - aB.nStart ),
  // @implements s-5sx69i
  // @tested-by #ut-lsguo7
  // #im-fe973f31
  fvaNamedFunction: ( aFile ) => fvaNamedFunctionForJavaScript(
    aFile.sText, aFile.sPath
  ),
  // @implements s-0fwl0f
  // @tested-by #it-tadl5f
  // @tested-by #ut-woig30
  // #im-04edb500
  fvaDependencies: ( aFile ) => faDependenciesForJavaScript(
    aFile.sText, aFile.sPath
  ),
  // @implements s-ai27le
  // @implements s-ke7dcy
  // #im-10821bd1
  // @tested-by #ut-sp9eq1
  fInsertTestIdentity: ( sText, aCall, sId ) => sText.slice( 0, aCall.nStart )
    + `/* {#${sId}} */ ` + sText.slice( aCall.nStart ),
  // @implements s-pjx54j
  // @implements s-b01rqk
  // @implements s-0nmcwv
  // @tested-by #it-4jjeby
  // @tested-by #it-jrff5w
  // @tested-by #it-ydgeyx
  // @tested-by #it-cevpbb
  // @tested-by #it-ijy839
  // @tested-by #it-80opte
  // @tested-by #it-fz4l61
  // @tested-by #it-6mpza7
  // @tested-by #ut-z5oppv
  // @tested-by #ut-0raup4
  // #im-95bb17be
  freCallWrapper: ( aSource, aHeader ) => freCallWrapper( aSource, aHeader, f ),
  // @implements s-yu9dcv
  // @implements s-ytxfg0
  // @implements s-xg7vjk
  // #im-c05f2ca0
  // @tested-by #it-4yes45
  // @tested-by #it-llixmj
  // @tested-by #ut-vlkuc4
  fsNormal: ( sPath, sText ) => {
    const aReading = faReadingForPath( sText, sPath );
    return f.fsCodeNormal( aReading.sSource, fvsClassForReading( aReading ));
  },
  fvsClass: ( sPath, sText ) => fvsClassForReading(
    faReadingForPath( sText, sPath )
  ),
  // @implements s-rv4wbq
  // @implements s-dkjdl0
  // #im-47559d2f
  // @tested-by #ut-u5ymhm
  // @tested-by #ut-hsv2vf
  fvaCodeReference: ( aFile ) => fvaCodeReferenceForJavaScript( aFile, f ),
  fvaFollows: ( aFile ) => f.fvaFollowsForCommentReader( aFile ),
  ftComments: ( aFile ) => {
    const [ , asnComment, vnCommentBlock ] = ftMaskForSource(
      faReadingForPath( aFile.sText, aFile.sPath ).sBlanked
    );
    return [ Array.from( asnComment ), vnCommentBlock ];
  },
  fbDirectiveGapLine: () => false
});
// @implements s-rh750h
// #im-ef493d26
// @tested-by #it-tybit5
// @tested-by #ut-z9th0h
fCreate.sLanguageName = "javascript";
fCreate.faProgramForPath = faProgramForPath;
fCreate.faReadingForPath = faReadingForPath;
fCreate.faDependenciesForPath = faDependenciesForJavaScript;
fCreate.faDependenciesForProgram = faDependenciesForProgram;
fCreate.fvaNamedFunctionForPath = fvaNamedFunctionForJavaScript;
fCreate.fvaNamedFunctionForProgram = fvaNamedFunctionForProgram;
fCreate.ftMaskForSource = ftMaskForSource;
fCreate.fvsClassForReading = fvsClassForReading;
fCreate.ftRangeJsx = ftRangeJsx;
fCreate.fsBlankedForRanges = fsBlankedForRanges;
fCreate.fvsKindForJsx = fvsKindForJsx;
// @implements s-wthfms
// @implements s-tgl5ly
// #im-3909fcc8
// @tested-by #it-nynzyr
// @tested-by #it-co7hbp
// @tested-by #ut-uku2yw
fCreate.fbCanReadPath = ( sPath, sText = "" ) => (
  /\.(?:js|mjs|cjs|jsx)$/.test( sPath )
  || ( !/(?:^|\/)[^/]*\.[^/]+$/.test( sPath )
    && /^#!\/usr\/bin\/env node(?:\s|$)/.test( sText ))
);
module.exports = fCreate;
