"use strict";

const path = require( "path" );

const reTestName = /^(?:.+\.test\.(?:sh|bash)|test_.+\.sh|.+_test\.sh|run_tests\.sh)$/;
const fsLineComment = ( sLine ) => sLine.replace( /^\s*#\s?/, "" );
// @implements s-mfkc16@10c3218
// @tested-by #t-k0wnno
const faHereDelimiter = ( sText, nStart ) => {
  let n = nStart;
  while( /[ \t]/.test( sText[ n ] || "" )){ n++;}
  let sDelimiter = "", sQuote = "";
  while( n < sText.length ){
    const ch = sText[ n ];
    if( sQuote === "'" ){
      if( ch === "'" ){ sQuote = "";}
      else{ sDelimiter += ch;}
      n++; continue;
    }
    if( ch === "\\" ){
      if( sText[ n + 1 ] === "\n" ){ n += 2; continue;}
      if( sText[ n + 1 ] === "\r" && sText[ n + 2 ] === "\n" ){
        n += 3; continue;
      }
      if( n + 1 < sText.length ){ sDelimiter += sText[ n + 1 ]; n += 2; continue;}
    }
    if( sQuote === '"' ){
      if( ch === '"' ){ sQuote = "";}
      else{ sDelimiter += ch;}
      n++; continue;
    }
    if( ch === "'" || ch === '"' ){
      sQuote = ch; n++; continue;
    }
    if( /[\s;|&<>]/.test( ch )){ break;}
    sDelimiter += ch;
    n++;
  }
  return sDelimiter === "" ? null : { sDelimiter };
};

// @implements s-9fk6j3@6bac58d
// @implements s-vdv2uu@f887856
// @implements s-mfkc16@10c3218
// @implements s-yrnp5s@45c5adb
// @implements s-6zwub7@97f2dd5
// @implements s-3rt4nj@342991c
// @tested-by #t-k0wnno
// @tested-by #t-hua4fu
const ftMaskBash = ( sText ) => {
  const vch = sText.split( "" );
  const vnComment = [];
  const vtComment = [];
  const vtLiteral = [];
  const vaHere = [];
  let sQuote = "";
  let bWordStart = true;
  let nLiteralStart = -1;
  const vaArithmetic = [];
  const fBlank = ( n ) => {
    if( n < vch.length && vch[ n ] !== "\n" && vch[ n ] !== "\r" ){
      vch[ n ] = " ";
    }
  };
  const fBlankRange = ( nStart, nEnd ) => {
    for( let n = nStart; n < nEnd; n++ ){ fBlank( n );}
  };
  for( let n = 0; n < sText.length; n++ ){
    const ch = sText[ n ];
    const chNext = sText[ n + 1 ];
    if( sQuote === "'" ){
      if( ch === "'" ){
        sQuote = "";
        vtLiteral.push([ nLiteralStart, n + 1 ]);
      }
      continue;
    }
    if( sQuote === '"' ){
      if( ch === "\\" ){ n++; continue;}
      if( ch === '"' ){
        sQuote = "";
        vtLiteral.push([ nLiteralStart, n + 1 ]);
      }
      continue;
    }
    if( sQuote === "ansi" ){
      if( ch === "\\" ){ n++; continue;}
      if( ch === "'" ){
        sQuote = "";
        vtLiteral.push([ nLiteralStart, n + 1 ]);
      }
      continue;
    }
    if( vaArithmetic.length > 0 ){
      const aArithmetic = vaArithmetic[ vaArithmetic.length - 1 ];
      if( ch === "(" ){ aArithmetic.nNested++;}
      else if( ch === ")" ){
        if( aArithmetic.nNested > 0 ){ aArithmetic.nNested--;}
        else if( chNext === ")" ){ vaArithmetic.pop(); n++;}
      }
      bWordStart = false;
      continue;
    }
    if( ch === "\\" ){
      if( chNext === "\n" ){ n++; continue;}
      if( chNext === "\r" && sText[ n + 2 ] === "\n" ){ n += 2; continue;}
      n++;
      bWordStart = false;
      continue;
    }
    if( ch === "$" && chNext === "(" && sText[ n + 2 ] === "(" ){
      vaArithmetic.push({ nNested: 0 });
      n += 2;
      bWordStart = false;
      continue;
    }
    if( bWordStart && ch === "(" && chNext === "(" ){
      vaArithmetic.push({ nNested: 0 });
      n++;
      bWordStart = false;
      continue;
    }
    if( ch === "$" && chNext === "'" ){
      nLiteralStart = n;
      sQuote = "ansi";
      n++;
      continue;
    }
    if( ch === "'" || ch === '"' ){
      nLiteralStart = n;
      sQuote = ch;
      bWordStart = false;
      continue;
    }
    if( ch === "#" && bWordStart ){
      const nLineEnd = sText.indexOf( "\n", n );
      const nEnd = nLineEnd < 0 ? sText.length : nLineEnd;
      const bShebang = n === 0 && chNext === "!";
      if( !bShebang ){
        vnComment.push( n );
        vtComment.push([ n, nEnd ]);
        fBlankRange( n, nEnd );
      }
      n = nEnd - 1;
      bWordStart = true;
      continue;
    }
    if( ch === "<" && chNext === "<" && sText[ n + 2 ] === "<" ){
      n += 2;
      continue;
    }
    if( ch === "<" && chNext === "<" && sText[ n - 1 ] !== "<" ){
      const bTabs = sText[ n + 2 ] === "-";
      const aDelimiter = faHereDelimiter( sText, n + ( bTabs ? 3 : 2 ));
      if( aDelimiter !== null ){
        vaHere.push({ ...aDelimiter, bTabs });
      }
    }
    if( ch === "\n" ){
      bWordStart = true;
      if( vaHere.length > 0 ){
        for( const aHere of vaHere.splice( 0 )){
          let nLineStart = n + 1;
          let nLineEnd = nLineStart;
          let bFound = false;
          while( nLineStart <= sText.length ){
            nLineEnd = sText.indexOf( "\n", nLineStart );
            if( nLineEnd < 0 ){ nLineEnd = sText.length;}
            const sLine = sText.slice( nLineStart, nLineEnd );
            const sLineForMatch = nLineEnd < sText.length
              && sLine.endsWith( "\r" )
              ? sLine.slice( 0, -1 )
              : sLine;
            const sDelimiter = aHere.bTabs
              ? sLineForMatch.replace( /^\t+/, "" )
              : sLineForMatch;
            if( sDelimiter === aHere.sDelimiter ){
              bFound = true;
              break;
            }
            if( nLineEnd === sText.length ){ break;}
            nLineStart = nLineEnd + 1;
          }
          const nBodyEnd = bFound ? nLineEnd : sText.length;
          if( nBodyEnd > n + 1 ){
            vtLiteral.push([ n + 1, nBodyEnd ]);
            fBlankRange( n + 1, bFound ? nLineEnd : nBodyEnd );
          }
          if( bFound ){
            n = nLineStart + aHere.sDelimiter.length - 1;
            if( sText[ n + 1 ] === "\n" ){ n++;}
          } else {
            n = sText.length;
            break;
          }
        }
      }
      continue;
    }
    bWordStart = /[\s;|&(){}]/.test( ch );
  }
  return [ vch.join( "" ), vnComment, {
    vtComment,
    vtLiteral: vtLiteral.filter(([ nStart, nEnd ]) => nEnd > nStart)
  }];
};

// @implements s-5sx69i@8713b08
// @tested-by #t-zkm850
const fvaNamedFunctionForBash = ( sText ) => {
  const [ sMasked ] = ftMaskBash( sText );
  const reFunction = /^\s*(?:function\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*(?:\(\s*\))?\s*\{/gm;
  const vaFunction = [];
  let aMatch;
  while(( aMatch = reFunction.exec( sMasked )) !== null ){
    const nOpen = reFunction.lastIndex - 1;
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

const fvsClassBash = ( sText ) => {
  const aRanges = ftMaskBash( sText )[ 2 ];
  const vsClass = new Array( sText.length ).fill( "c" );
  aRanges.vtComment.forEach(([ nStart, nEnd ]) => {
    for( let n = nStart; n < nEnd; n++ ){ vsClass[ n ] = "m";}
  });
  aRanges.vtLiteral.forEach(([ nStart, nEnd ]) => {
    for( let n = nStart; n < nEnd; n++ ){ vsClass[ n ] = "l";}
  });
  return vsClass;
};

// @implements s-qqyciz@cfdb477
// @tested-by #t-k0wnno
const fvnExecutableLineBash = ( sText ) => {
  const vsLine = ftMaskBash( sText )[ 0 ].split( "\n" );
  const vnExecutable = [];
  let bContinued = false;
  vsLine.forEach(( sLine, nLine ) => {
    const sTrim = sLine.trim();
    const bContinues = /\\\s*$/.test( sTrim );
    if( !bContinued && sTrim !== ""
      && !/^(?:then|do|fi|done|else|esac|;;|;&|;;&|\{|\})\s*;?$/.test( sTrim )
      && !/^(?:if|while|until|select|case\b.*\bin\s*;?|function\s+[A-Za-z_][A-Za-z0-9_]*)$/.test( sTrim )
      && !/^(?:function\s+)?[A-Za-z_][A-Za-z0-9_]*\s*(?:\(\s*\))?\s*\{\s*$/.test( sTrim )
    ){
      vnExecutable.push( nLine + 1 );
    }
    bContinued = bContinues;
  });
  return vnExecutable;
};

// @implements s-yrnp5s@45c5adb
// @implements s-6zwub7@97f2dd5
// @tested-by #t-hua4fu
const fnFirstLogicalCommandEndBash = ( sText, nStart ) => {
  const vtLiteral = ftMaskBash( sText )[ 2 ].vtLiteral;
  const vsClass = fvsClassBash( sText );
  let nLineStart = sText.lastIndexOf( "\n", nStart - 1 ) + 1;
  let nNewline = sText.indexOf( "\n", nStart );
  while( nNewline >= 0 ){
    const nLineEnd = nNewline > 0 && sText[ nNewline - 1 ] === "\r"
      ? nNewline - 1 : nNewline;
    const bInLiteral = vtLiteral.some(([ nLiteralStart, nLiteralEnd ]) => (
      nNewline >= nLiteralStart && nNewline < nLiteralEnd
    ));
    const sLine = sText.slice( nLineStart, nLineEnd );
    const sCode = Array.from( sLine, ( ch, n ) => (
      vsClass[ nLineStart + n ] === "c" ? ch : " "
    )).join( "" ).trimEnd();
    const cBackslash = ( sLine.match( /\\+$/ ) || [ "" ] )[ 0 ].length;
    const bBackslash = cBackslash % 2 === 1
      && vsClass[ nLineStart + sLine.length - 1 ] === "c";
    const bOperator = /(?:&&|\|\||\|&|\||&)$/.test( sCode );
    if( !bInLiteral && !bBackslash && !bOperator ){ return nLineEnd;}
    nLineStart = nNewline + 1;
    nNewline = sText.indexOf( "\n", nLineStart );
  }
  return sText.length;
};

const freTraceBash = /__CONCORD_COV__(.*):([0-9]+)__ /;

// @implements s-1cabsl@c392ae5
// @tested-by #t-hua4fu
const fvaTraceBash = ( sText, sDirCwd ) => {
  const aaLineForPath = new Map();
  sText.split( /\r?\n/ ).forEach(( sLine ) => {
    const vaMatch = sLine.match( freTraceBash );
    if( vaMatch === null ){ return;}
    const sPath = path.resolve( sDirCwd, vaMatch[ 1 ] );
    const vnLine = aaLineForPath.get( sPath ) || new Set();
    vnLine.add( Number( vaMatch[ 2 ] ));
    aaLineForPath.set( sPath, vnLine );
  });
  return aaLineForPath;
};

// @implements s-k3nfhj@45aa33f
// @tested-by #t-hua4fu
const fbBashShebang = ( sPath, sText ) => (
  path.extname( sPath ) === ""
  && typeof sText === "string"
  && /^#!\s*(?:\/usr\/bin\/env\s+)?(?:\S*\/)?bash(?:\s|$)/.test(
    sText.split( "\n", 1 )[ 0 ]
  )
);

// @implements s-9fk6j3@6bac58d
// @tested-by #t-hua4fu
const fvaCodeReferenceForBash = ( aFile, f ) => {
  const vsLine = aFile.sText.split( "\n" );
  const vnComment = ftMaskBash( aFile.sText )[ 1 ];
  let bHeader = true;
  let nLineCode = Infinity;
  const vaDirective = [
    [ "implements", f.reImplementsText, f.reImplementsLine, f.reImplementsLoose ],
    [ "tested-by", f.reTestedByText, f.reTestedByLine, f.reTestedByLoose ],
    [ "checks", f.reChecksText, f.reChecksLine, f.reChecksLoose ]
  ];
  const vnLineStart = f.fvnLineStart( vsLine );
  const vaRef = [];
  vsLine.forEach(( sLine, n ) => {
    const sTrim = sLine.trim();
    const bShebang = n === 0 && sTrim.startsWith( "#!" );
    const bComment = sTrim === "" || sTrim.startsWith( "#" );
    if( bHeader && !bComment && !bShebang ){
      bHeader = false;
      nLineCode = n;
    }
    const nComment = vnComment.find(( nAt ) => (
      f.fnLineAt( vnLineStart, nAt ) === n
    ));
    if( nComment === undefined ){ return;}
    const sAfter = fsLineComment( sLine );
    vaDirective.forEach(([ sKind, reText, reWell, reLoose ]) => {
      if( !reText.test( sAfter )){ return;}
      const vsLoose = sAfter.match( reLoose );
      vaRef.push({
        sPath: f.fsPosix( aFile.sPath ), nLine: n + 1, sKind,
        sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
        sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
        bWell: reWell.test( sLine.replace( /^(\s*)#/, "$1//" )),
        sText: sLine.trim()
      });
    });
  });
  return vaRef.concat( f.fvaMisplacedForFile( aFile, nLineCode ));
};

// @implements s-9fk6j3@6bac58d
// @implements s-g76ukd@a892552
// @implements s-k3nfhj@45aa33f
// @implements s-ycwj4o@7836a5a
// @tested-by #t-k0wnno
// @tested-by #t-hua4fu
const fCreate = ( f ) => ({
  sName: "bash",
  vsExtension: [ ".sh", ".bash" ],
  vsTestSuffix: [ "sh", "bash" ],
  fbHasTestFiles: () => true,
  fbRequiresExecutable: true,
  fbCanReadPath: ( sPath, sText ) => /\.(?:sh|bash)$/.test( sPath )
    || fbBashShebang( sPath, sText ),
  fbIsTestPath: ( sPath ) => reTestName.test( path.basename( sPath )),
  faHeader: ( aSource ) => {
    const nFound = aSource.vsLineMasked.findIndex(( sLine, n ) => (
      sLine.trim() !== "" && !( n === 0 && aSource.vsLine[ n ].startsWith( "#!" ))
    ));
    return { nLineCode: nFound < 0 ? aSource.vsLine.length : nFound, nLineDoc: 0 };
  },
  faSource: ( sText ) => {
    const [ sMasked, vnComment ] = ftMaskBash( sText );
    return { sMasked, asnComment: new Set( vnComment ) };
  },
  // @implements s-6zwub7@97f2dd5
  // @tested-by #t-k0wnno
  // @tested-by #t-hua4fu
  fvaTestUnit: ( aSource ) => {
    if( !aSource.bExplicitTest
      && !reTestName.test( path.basename( aSource.sPath ))
    ){ return [];}
    const sName = path.basename( aSource.sPath ).replace( /\.(?:sh|bash)$/, "" );
    const nLine = aSource.aHeader.nLineCode;
    const nStart = aSource.vnLineStart[ nLine ] ?? aSource.sText.length;
    const nIdentityEnd = fnFirstLogicalCommandEndBash(
      aSource.sText, nStart
    );
    return [{
      sKind: "test", sName, sBody: aSource.sText.slice( nStart ), nStart,
      nEnd: aSource.sText.length, nLine,
      nIdentityLine: aSource.sText.slice( 0, nIdentityEnd ).split( "\n" ).length
    }];
  },
  // @implements s-5sx69i@8713b08
  // @tested-by #t-zkm850
  fvaNamedFunction: ( aFile ) => fvaNamedFunctionForBash( aFile.sText ),
  // @implements s-55ezqi@e87348e
  // @tested-by #t-hua4fu
  fInsertTestIdentity: ( sText, aCall, sId ) => {
    const nInsert = fnFirstLogicalCommandEndBash( sText, aCall.nStart );
    return sText.slice( 0, nInsert ) + ` # {#${sId}}`
      + sText.slice( nInsert );
  },
  fsNormal: ( sPath, sText ) => f.fsCodeNormal( sText, fvsClassBash( sText )),
  fvsClass: ( sPath, sText ) => fvsClassBash( sText ),
  fvnExecutableLine: ( sText ) => fvnExecutableLineBash( sText ),
  fvaCodeReference: ( aFile ) => fvaCodeReferenceForBash( aFile, f ),
  fvaFollows: ( aFile ) => f.fvaFollowsForCommentReader( aFile ),
  ftComments: ( aFile ) => [ ftMaskBash( aFile.sText )[ 1 ], [] ],
  fsDirectiveLine: ( sLine, nColumn ) => sLine.slice( 0, nColumn )
    + "//" + sLine.slice( nColumn + 1 ),
  freCallWrapper: () => null,
  fbDirectiveGapLine: () => false
});
fCreate.sLanguageName = "bash";
fCreate.fbCanReadPath = ( sPath, sText ) => /\.(?:sh|bash)$/.test( sPath )
  || fbBashShebang( sPath, sText );
fCreate.fbIsTestPath = ( sPath ) => reTestName.test( path.basename( sPath ));
fCreate.ftMaskBash = ftMaskBash;
fCreate.fvsClassBash = fvsClassBash;
fCreate.fvnExecutableLineBash = fvnExecutableLineBash;
fCreate.fvaTraceBash = fvaTraceBash;
fCreate.fvaNamedFunctionForPath = ( sText ) => fvaNamedFunctionForBash( sText );
module.exports = fCreate;
