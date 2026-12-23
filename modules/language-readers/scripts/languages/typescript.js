"use strict";

const babelParser = require( "@babel/parser" );
const fCreateJavaScript = require( "./javascript.js" );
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
// @implements s-ofl0ov
// @implements s-mnq4ul
// #im-d0b70d8d
// @tested-by #ut-rp50cg
// @tested-by #it-s9vb8j
// @tested-by #it-5hln8r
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

// @implements s-6iteu3
// @implements s-mz9otb
// @tested-by #it-5hln8r
// @tested-by #it-2vm1rl
// @tested-by #ut-970jzv
// @tested-by #ut-go48jz
// @tested-by #it-ckxgb5
// @tested-by #it-fr5n0x
// @tested-by #it-o60fxp
// #im-cb9be85b
const faFileForPath = ( sText, sPath ) => {
  if( !/\.(?:ts|tsx)$/.test( sPath )){ return null;}
  try{
    return babelParser.parse( sText, {
      sourceType: "unambiguous", errorRecovery: true,
      plugins: [ "typescript", ...( fbTsx( sPath ) ? [ "jsx" ] : []) ]
    });
  } catch( xErr ){ return null;}
};

const faProgramForPath = ( sText, sPath ) => (
  faFileForPath( sText, sPath )?.program ?? null
);
const fbTsx = ( sPath ) => sPath.endsWith( ".tsx" );

// @implements s-lwbls1
// #im-31b0da14
// @tested-by #it-s9vb8j
// @tested-by #ut-15907i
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

// @implements s-r1w009
// @tested-by #ut-mg71hn
// @tested-by #ut-q9x1zf
// #im-04860d7a
const faDependenciesForTypeScript = ( aFile ) => {
  const aProgram = faProgramForPath( aFile.sText, aFile.sPath );
  return aProgram === null
    ? { bParsed: false, vaDependency: [], vaUnexamined: [{
      nLine: 1, sReason: `could not parse ${aFile.sPath}`
    }] }
    : fCreateJavaScript.faDependenciesForProgram( aProgram );
};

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

const fCreate = ( f ) => {
  const aJavaScript = fCreateJavaScript( f );
  return {
    // @implements s-k9xdwy
    // @tested-by #it-5hln8r
    // @tested-by #it-lcwcqq
    // @tested-by #ut-e223hq
    // @tested-by #ut-t8vrtc
    // #im-ede82bab
    sName: "typescript",
    // @implements s-6iteu3
    // @implements s-xp3ei7
    // @tested-by #ut-bjoewk
    // #im-b3f9dc65
    // @tested-by #it-mbwo8m
    // @tested-by #it-87ban3
    vsExtension: [ ".ts", ".tsx" ],
    // @implements s-ghis6o
    // @implements s-2t4tbs
    // #im-4f18eed9
    // @tested-by #ut-n9hp01
    // @tested-by #it-51q6bz
    vsTestSuffix: [ "ts", "tsx" ],
    // @implements s-ynddle
    // #im-2483a7da
    // @tested-by #ut-kkyuw5
    // @tested-by #ut-nmwyn4
    fbHasTestFiles: () => true,
    faHeader: ( aSource ) => aJavaScript.faHeader( aSource ),
    // @implements s-rv4wbq
    // @implements s-z7g07z
    // @implements s-lwbls1
    // @implements s-1lzwxr
    // #im-4b4fc016
    // @tested-by #it-5hln8r
    // @tested-by #it-23ulxx
    // @tested-by #it-kg1eto
    // @tested-by #it-cepn2p
    // @tested-by #it-qg6d76
    // @tested-by #ut-soyybk
    faSource: ( sText, sPath ) => {
      const aReading = faReadingForPath( sText, sPath );
      const [ sMasked, asnComment ] = fCreateJavaScript.ftMaskForSource(
        aReading.sBlanked
      );
      return { sMasked, asnComment };
    },
    // @implements s-qkq11z
    // @implements s-cn3oqp
    // @implements s-24nin4
    // #im-708a3783
    // @tested-by #it-gzmspd
    // @tested-by #it-yt0pcf
    // @tested-by #it-xmfj22
    // @tested-by #ut-wh4j8l
    fvaTestUnit: ( aSource ) => aJavaScript.fvaTestUnit( aSource ),
    // @implements s-5sx69i
    // #im-40eafb8b
    // @tested-by #it-zkm850
    // @tested-by #it-kr0c1h
    // @tested-by #ut-k9bisl
    // @tested-by #ut-9qtlz0
    // @tested-by #ut-nc8dav
    fvaNamedFunction: ( aFile ) => fCreateJavaScript.fvaNamedFunctionForProgram(
      faProgramForPath( aFile.sText, aFile.sPath )
    ),
    fvaDependencies: ( aFile ) => faDependenciesForTypeScript( aFile ),
    // @implements s-ke7dcy
    // @implements s-6k8w9p
    // @tested-by #ut-83101u
    // @tested-by #ut-udp25f
    // #im-7b7ef326
    fInsertTestIdentity: ( sText, aCall, sId ) => (
      aJavaScript.fInsertTestIdentity( sText, aCall, sId )
    ),
    // @implements s-me9dys
    // @implements s-ofl0ov
    // @implements s-xsehoc
    // @implements s-ytxfg0
    // @implements s-y95kc0
    // @implements s-ijgfvl
    // @tested-by #it-4yes45
    // @tested-by #it-qz0ia6
    // @tested-by #it-m6ajmr
    // @tested-by #it-ofyv65
    // @tested-by #it-udwqit
    // @tested-by #it-zt02hi
    // @tested-by #ut-zt7zwy
    // @tested-by #ut-qunfw1
    // #im-7459166d
    fsNormal: ( sPath, sText ) => {
      const aReading = faReadingForPath( sText, sPath );
      return f.fsCodeNormal(
        aReading.sSource, fCreateJavaScript.fvsClassForReading( aReading )
      );
    },
    fvsClass: ( sPath, sText ) => fCreateJavaScript.fvsClassForReading(
      faReadingForPath( sText, sPath )
    ),
    // @implements s-z7g07z
    // @tested-by #it-j3l780
    // @tested-by #it-836a43
    // @tested-by #it-5hln8r
    // @tested-by #ut-evtcud
    // #im-3575411e
    fvaCodeReference: ( aFile ) => fvaCodeReferenceForTypeScript(
      aFile, aJavaScript
    ),
    fvaFollows: ( aFile ) => aJavaScript.fvaFollows( aFile ),
    // @implements s-4a649q
    // @tested-by #it-hntc7u
    // @tested-by #it-re2r1a
    // @tested-by #it-7b9r5w
    // @tested-by #ut-m0i7mk
    // #im-c42937ce
    ftComments: ( aFile ) => aJavaScript.ftComments( aFile ),
    // @implements s-qkq11z
    // @tested-by #it-u4arre
    // @tested-by #it-vzcgcu
    // @tested-by #ut-5ru6xo
    // #im-21f7e974
    freCallWrapper: ( aSource, aHeader ) => (
      aJavaScript.freCallWrapper( aSource, aHeader )
    ),
    fbDirectiveGapLine: () => false
  };
};
// @implements s-rh750h
// @tested-by #it-tybit5
// @tested-by #ut-cn9gms
// #im-05218299
fCreate.sLanguageName = "typescript";
fCreate.faProgramForPath = faProgramForPath;
fCreate.faReadingForPath = faReadingForPath;
fCreate.faDependenciesForPath = ( sText, sPath ) => {
  const aProgram = faProgramForPath( sText, sPath );
  return aProgram === null
    ? { bParsed: false, vaDependency: [], vaUnexamined: [{
      nLine: 1, sReason: `could not parse ${sPath}`
    }] }
    : fCreateJavaScript.faDependenciesForProgram( aProgram );
};
// @implements s-5sx69i
// #im-a175e86b
// @tested-by #it-zkm850
// @tested-by #ut-vhwv56
fCreate.fvaNamedFunctionForPath = ( sText, sPath ) => (
  fCreateJavaScript.fvaNamedFunctionForProgram(
    faProgramForPath( sText, sPath )
  )
);
// @implements s-6iteu3
// @implements s-xp3ei7
// #im-6d60c1b0
// @tested-by #it-5hln8r
// @tested-by #ut-c47bsq
fCreate.fbCanReadPath = ( sPath ) => /\.(?:ts|tsx)$/.test( sPath );
module.exports = fCreate;
