"use strict";

const babelParser = require( "@babel/parser" );
const fCreateJavaScript = require( "./javascript" );
const asTypeOnly = new Set([
  "TSTypeAnnotation", "TSTypeParameterDeclaration",
  "TSTypeParameterInstantiation", "TSInterfaceDeclaration",
  "TSTypeAliasDeclaration", "TSDeclareFunction", "TSExportAssignment",
  "TSNamespaceExportDeclaration", "TSDeclareMethod",
  "TSAsExpression", "TSSatisfiesExpression"
]);
const asTypeAfterExpression = new Set([
  "TSNonNullExpression", "TSInstantiationExpression"
]);
const asKeyUnvisited = new Set([ "loc", "tokens", "comments" ]);
// @implements s-qap8tu@d02b68f
// @tested-by #t-5hln8r
const fbTsx = ( sPath ) => sPath.endsWith( ".tsx" );

// @implements s-me9dys@227966a
// @tested-by #t-5hln8r
const ftRangeErased = ( x ) => {
  if( asTypeOnly.has( x.type )){
    return [ x.expression === undefined ? x.start : x.expression.end, x.end ];
  }
  if( x.type === "TSTypeAssertion" ){ return [ x.start, x.expression.start ];}
  if( asTypeAfterExpression.has( x.type )){ return [ x.expression.end, x.end ];}
  if( x.type === "ImportDeclaration" && x.importKind === "type" ){
    return [ x.start, x.end ];
  }
  if( x.type === "TSImportEqualsDeclaration" && x.importKind === "type" ){
    return [ x.start, x.end ];
  }
  return x.declare === true ? [ x.start, x.end ] : null;
};

// @implements s-mnq4ul@c5692ee
const fvaRangesErased = ( x ) => {
  if( x.type === "ExportAllDeclaration" && x.exportKind === "type" ){
    return [[ x.start, x.end ]];
  }
  if( x.type !== "ExportNamedDeclaration" ){
    const tErased = ftRangeErased( x );
    return tErased === null ? [] : [ tErased ];
  }
  if( x.exportKind === "type" ){ return [[ x.start, x.end ]];}
  const vaSpecifier = x.specifiers || [];
  const vnType = vaSpecifier.map(( aSpecifier, n ) => (
    aSpecifier.exportKind === "type" ? n : -1
  )).filter(( n ) => n >= 0 );
  if( vnType.length === 0 ){
    const tErased = ftRangeErased( x );
    return tErased === null ? [] : [ tErased ];
  }
  if( vnType.length === vaSpecifier.length ){
    return [[ x.start, x.end ]];
  }
  const vaRange = [];
  for( let n = 0; n < vaSpecifier.length; n++ ){
    if( vaSpecifier[ n ].exportKind !== "type" ){ continue;}
    if( n > 0 && vaSpecifier[ n - 1 ].exportKind === "type" ){ continue;}
    let nLast = n;
    while( nLast + 1 < vaSpecifier.length
      && vaSpecifier[ nLast + 1 ].exportKind === "type" ){
      nLast++;
    }
    const bAtEnd = nLast === vaSpecifier.length - 1;
    vaRange.push([
      bAtEnd && n > 0 ? vaSpecifier[ n - 1 ].end : vaSpecifier[ n ].start,
      bAtEnd ? vaSpecifier[ nLast ].end : vaSpecifier[ nLast + 1 ].start
    ]);
  }
  return vaRange;
};

// @implements s-qap8tu@d02b68f
// @implements s-lwbls1@62d3bb8
// @tested-by #t-gzmspd
// @tested-by #t-5hln8r
// @tested-by #t-23ulxx
const faFileForPath = ( sText, sPath ) => {
  if( !/\.(?:ts|tsx)$/.test( sPath )){ return null;}
  try{
    return babelParser.parse( sText, {
      sourceType: "unambiguous", errorRecovery: true,
      plugins: [ "typescript", ...( fbTsx( sPath ) ? [ "jsx" ] : []) ]
    });
  } catch( xErr ){ return null;}
};

// @implements s-qap8tu@d02b68f
const faProgramForPath = ( sText, sPath ) => (
  faFileForPath( sText, sPath )?.program ?? null
);

// @implements s-me9dys@227966a
// @implements s-lwbls1@62d3bb8
// @tested-by #t-5hln8r
// @tested-by #t-23ulxx
const faReadingForPath = ( sText, sPath ) => {
  const aProgram = faProgramForPath( sText, sPath );
  if( aProgram === null ){ return { sSource: sText, sBlanked: sText, vsJsx: null };}
  const vtErased = [], vtJsx = [];
  const fVisit = ( x, xParent ) => {
    if( x === null || typeof x !== "object" ){ return;}
    if( Array.isArray( x )){ x.forEach(( xItem ) => fVisit( xItem, xParent )); return;}
    const bNode = typeof x.type === "string";
    if( bNode ){
      const vaErased = fvaRangesErased( x );
      const tJsx = fCreateJavaScript.ftRangeJsx( x, xParent );
      vtErased.push( ...vaErased );
      if( tJsx !== null ){ vtJsx.push( tJsx );}
    }
    Object.keys( x ).filter(( sKey ) => !asKeyUnvisited.has( sKey ))
      .forEach(( sKey ) => fVisit( x[ sKey ], bNode ? x : xParent ));
  };
  fVisit( aProgram, null );
  const sSource = fCreateJavaScript.fsBlankedForRanges( sText, vtErased );
  if( !fbTsx( sPath )){ return { sSource, sBlanked: sSource, vsJsx: null };}
  const vsJsx = fCreateJavaScript.fvsKindForJsx( sText.length, vtJsx );
  const sBlanked = sSource.split( "" ).map(( ch, n ) => (
    vsJsx[ n ] === null || ch === "\n" || ch === "\r" ? ch : " "
  )).join( "" );
  return { sSource, sBlanked, vsJsx };
};

// @implements s-z7g07z@6db8f99
// @tested-by #t-5hln8r
const fvaCodeReferenceForTypeScript = ( aFile, aJavaScript ) => {
  if( !fbTsx( aFile.sPath )){ return aJavaScript.fvaCodeReference( aFile );}
  const aParsed = faFileForPath( aFile.sText, aFile.sPath );
  if( aParsed === null ){ return aJavaScript.fvaCodeReference( aFile );}
  const vaExpression = [];
  const fVisit = ( x ) => {
    if( x === null || typeof x !== "object" ){ return;}
    if( Array.isArray( x )){ x.forEach( fVisit ); return;}
    if( x.type === "JSXExpressionContainer" ){
      vaExpression.push([ x.start, x.end ]);
    }
    Object.keys( x ).filter(( sKey ) => !asKeyUnvisited.has( sKey ))
      .forEach(( sKey ) => fVisit( x[ sKey ]));
  };
  fVisit( aParsed.program );
  const vaIgnore = aParsed.comments.filter(( aComment ) => (
    vaExpression.some(([ nStart, nEnd ]) => (
      aComment.start >= nStart && aComment.end <= nEnd
    ))
  ));
  if( vaIgnore.length === 0 ){ return aJavaScript.fvaCodeReference( aFile );}
  const vch = aFile.sText.split( "" );
  vaIgnore.forEach(({ start: nStart, end: nEnd }) => {
    for( let n = nStart; n < nEnd; n++ ){
      if( vch[ n ] !== "\n" && vch[ n ] !== "\r" ){ vch[ n ] = " ";}
    }
  });
  return aJavaScript.fvaCodeReference({ ...aFile, sText: vch.join( "" )});
};

// @implements s-k9xdwy@0bf1515
// @tested-by #t-gzmspd
// @tested-by #t-5hln8r
const fCreate = ( f ) => {
  const aJavaScript = fCreateJavaScript( f );
  return {
    sName: "typescript",
    // @implements s-qap8tu@d02b68f
    vsExtension: [ ".ts", ".tsx" ],
    // @implements s-qap8tu@d02b68f
    vsTestSuffix: [ "ts", "tsx" ],
    // @implements s-qap8tu@d02b68f
    fbHasTestFiles: () => true,
    faHeader: ( aSource ) => aJavaScript.faHeader( aSource ),
    // @implements s-3mnehj@681e132
    // @implements s-z7g07z@6db8f99
    // @implements s-lwbls1@62d3bb8
    // @tested-by #t-gzmspd
    // @tested-by #t-5hln8r
    // @tested-by #t-23ulxx
    faSource: ( sText, sPath ) => {
      const aReading = faReadingForPath( sText, sPath );
      const [ sMasked, asnComment ] = fCreateJavaScript.ftMaskForSource(
        aReading.sBlanked
      );
      return { sMasked, asnComment };
    },
    // @implements s-qkq11z@1273ca2
    // @tested-by #t-gzmspd
    fvaTestUnit: ( aSource ) => aJavaScript.fvaTestUnit( aSource ),
    // @implements s-5sx69i@8713b08
    // @tested-by #t-zkm850
    fvaNamedFunction: ( aFile ) => fCreateJavaScript.fvaNamedFunctionForProgram(
      faProgramForPath( aFile.sText, aFile.sPath )
    ),
    fInsertTestIdentity: ( sText, aCall, sId ) => (
      aJavaScript.fInsertTestIdentity( sText, aCall, sId )
    ),
    // @implements s-me9dys@227966a
    // @implements s-rolffo@1dccf9b
    // @tested-by #t-2g90a3
    // @tested-by #t-4yes45
    // @tested-by #t-5hln8r
    fsNormal: ( sPath, sText ) => {
      const aReading = faReadingForPath( sText, sPath );
      return f.fsCodeNormal(
        aReading.sSource, fCreateJavaScript.fvsClassForReading( aReading )
      );
    },
    // @tested-by #t-5hln8r
    fvsClass: ( sPath, sText ) => fCreateJavaScript.fvsClassForReading(
      faReadingForPath( sText, sPath )
    ),
    // @implements s-3mnehj@681e132
    // @implements s-z7g07z@6db8f99
    // @tested-by #t-5hln8r
    fvaCodeReference: ( aFile ) => fvaCodeReferenceForTypeScript(
      aFile, aJavaScript
    ),
    // @tested-by #t-5hln8r
    fvaFollows: ( aFile ) => aJavaScript.fvaFollows( aFile ),
    // @tested-by #t-5hln8r
    ftComments: ( aFile ) => aJavaScript.ftComments( aFile ),
    // @tested-by #t-5hln8r
    freCallWrapper: ( aSource, aHeader ) => (
      aJavaScript.freCallWrapper( aSource, aHeader )
    ),
    // @tested-by #t-5hln8r
    fbDirectiveGapLine: () => false
  };
};
// @implements s-rh750h@cc70238
// @tested-by #t-tybit5
fCreate.sLanguageName = "typescript";
fCreate.faProgramForPath = faProgramForPath;
fCreate.faReadingForPath = faReadingForPath;
// @implements s-5sx69i@8713b08
// @tested-by #t-zkm850
fCreate.fvaNamedFunctionForPath = ( sText, sPath ) => (
  fCreateJavaScript.fvaNamedFunctionForProgram(
    faProgramForPath( sText, sPath )
  )
);
// @implements s-qap8tu@d02b68f
// @tested-by #t-5hln8r
fCreate.fbCanReadPath = ( sPath ) => /\.(?:ts|tsx)$/.test( sPath );
module.exports = fCreate;
