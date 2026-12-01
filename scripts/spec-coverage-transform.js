"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsSha1 } = require( "./spec-coverage-window.js" );
const {
  vsParserPlugin, fsPathRel, fbInRootScope, fxMapForSource, fsKeyMapFile
} = require( "./spec-coverage-collect.js" );

const sDirJestTransform = path.dirname( require.resolve( "@jest/transform" ));
const fxJestDependency = ( sName ) => require(
  require.resolve( sName, { paths: [ sDirJestTransform ]})
);
const { transformSync } = fxJestDependency( "@babel/core" );
const pluginIstanbul = fxJestDependency( "babel-plugin-istanbul" ).default;
const convertSourceMap = fxJestDependency( "convert-source-map" );

const sPrefixCounter = "cov_";
const sTextSelf = fs.readFileSync( __filename, "utf8" );

const faNodeRootForMember = ( aNode ) => (
  aNode.type === "MemberExpression"
    ? faNodeRootForMember( aNode.object )
    : aNode
);

const fbCounterCall = ( aNode ) => (
  aNode.type === "CallExpression"
  && aNode.arguments.length === 0
  && aNode.callee.type === "Identifier"
  && aNode.callee.name.startsWith( sPrefixCounter )
);

const fpluginCounterGuard = ({ types: t }, aPluginOptions = {}) => {
  const bContextModule = path.resolve( aPluginOptions.sPath || "" )
    === path.join( __dirname, "spec-coverage-context.js" );
  const fGuard = ( pathUpdate ) => {
    const aArg = pathUpdate.node.argument;
    if( aArg.type !== "MemberExpression" ){ return;}
    const aCounter = aArg.object;
    if(
      aCounter.type === "MemberExpression"
      && aCounter.property.name === "s"
      && aArg.computed
      && aArg.property.type === "NumericLiteral"
      && !bContextModule
    ){
      const aOriginal = pathUpdate.node;
      aArg.object = t.conditionalExpression(
        t.binaryExpression(
          "===",
          t.unaryExpression( "typeof", t.identifier( aCounter.object.callee.name )),
          t.stringLiteral( "function" )
        ),
        aArg.object,
        t.arrayExpression([])
      );
      const aHook = t.memberExpression(
        t.identifier( "globalThis" ),
        t.identifier( "__concordCoverageRecord" )
      );
      const aInvoke = t.callExpression( aHook, [
        t.stringLiteral( aPluginOptions.sPath || "" ),
        t.numericLiteral( aArg.property.value )
      ]);
      pathUpdate.replaceWith( t.sequenceExpression([
        t.conditionalExpression(
          t.binaryExpression(
            "===",
            t.unaryExpression( "typeof", aHook ),
            t.stringLiteral( "function" )
          ),
          aInvoke,
          t.numericLiteral( 0 )
        ),
        aOriginal
      ]));
      pathUpdate.skip();
      return;
    }
    const aRoot = faNodeRootForMember( aArg.object );
    if( !fbCounterCall( aRoot )){ return;}
    aArg.object = t.conditionalExpression(
      t.binaryExpression(
        "===",
        t.unaryExpression( "typeof", t.identifier( aRoot.callee.name )),
        t.stringLiteral( "function" )
      ),
      aArg.object,
      t.arrayExpression([])
    );
  };
  return {
    visitor: {
      Program: {
        exit( pathProgram ){
          pathProgram.traverse({ UpdateExpression: fGuard });
  }}}};
};

// @implements s-m3tqg6@8e17ef1
// @implements s-poh5ca@ed6d98c
// @tested-by #t-eynsyh
// @tested-by #t-bccvt4
const faInputForProcessed = ( xProcessed, sBefore, sPath ) => {
  const aInput = typeof xProcessed === "string"
    ? { code: xProcessed, map: null }
    : xProcessed;
  if( aInput.map !== null && aInput.map !== undefined && aInput.map !== "" ){
    return aInput;
  }
  const xMap = convertSourceMap.fromSource( aInput.code );
  const sCode = xMap ? xMap.toObject() : null;
  if(
    sCode === null
    && aInput.code.split( /\r\n?|\n|\u2028|\u2029/ ).length
      !== sBefore.split( /\r\n?|\n|\u2028|\u2029/ ).length
  ){
    throw new Error( "spec-coverage: transformer shifted source lines without "
      + "a source map: " + sPath );
  }
  return { code: aInput.code, map: sCode };
};

const fvxPluginForRoot = ( sDirRoot, xMapInput, sPath ) => [
  [ pluginIstanbul, {
    compact: false,
    cwd: sDirRoot,
    exclude: [],
    extension: false,
    inputSourceMap: xMapInput,
    useInlineSourceMaps: false
  }],
  [ fpluginCounterGuard, { sPath }]
];

const fxMapOwn = ( sSource, sPath, sDirRoot ) => (
  fbInRootScope( sDirRoot, fsPathRel( sDirRoot, sPath ))
    ? null
    : fxMapForSource( sSource, sPath )
);

// @implements s-m3tqg6@8e17ef1
// @tested-by #t-gmxew1
const fsSourceInstrumented = ( sSource, sPath, aOptions ) => {
  try{
    return transformSync( sSource, {
      babelrc: false,
      configFile: false,
      filename: sPath,
      sourceType: "unambiguous",
      parserOpts: { plugins: vsParserPlugin },
      retainLines: true,
      plugins: fvxPluginForRoot(
        aOptions.config.rootDir,
        fxMapOwn( sSource, sPath, aOptions.config.rootDir ),
        sPath
      ),
      sourceMaps: false
    }).code;
  }
  catch( xErr ){ return null;}
};

// @tested-by #t-70xcgd
const faOutputForResult = ( aResult, aInput ) => (
  aResult && typeof aResult.code === "string"
    ? { code: aResult.code, map: aResult.map || null }
    : aInput
);

// @implements s-m3tqg6@8e17ef1
// @tested-by #t-sobme4
const faInstrumented = ({ aInput, bMapAlways, sPath, aOptions }) => {
  const aResult = transformSync( aInput.code, {
    auxiliaryCommentBefore: " istanbul ignore next ",
    babelrc: false,
    caller: {
      name: "@jest/transform",
      supportsDynamicImport: aOptions.supportsDynamicImport,
      supportsExportNamespaceFrom: aOptions.supportsExportNamespaceFrom,
      supportsStaticESM: aOptions.supportsStaticESM,
      supportsTopLevelAwait: aOptions.supportsTopLevelAwait
    },
    configFile: false,
    filename: sPath,
    plugins: fvxPluginForRoot( aOptions.config.rootDir, aInput.map, sPath ),
    sourceMaps: bMapAlways || aInput.map !== null ? "both" : false
  });
  return faOutputForResult( aResult, aInput );
};

const fxExportForModule = ( xModule ) => (
  xModule && xModule.__esModule && xModule.default ? xModule.default : xModule
);

// @implements s-m3tqg6@8e17ef1
class GuardedTransformer {
  constructor( transformerInner, xConfigInner ){
    this.transformerInner = transformerInner;
    this.xConfigInner = xConfigInner;
    this.canInstrument = true;
  }

  faOptionsInner( aOptions ){
    return {
      ...aOptions, instrument: false, transformerConfig: this.xConfigInner
    };
  }

  fsKeyInner( sSource, sPath, aOptions ){
    const transformer = this.transformerInner;
    return transformer !== null && typeof transformer.getCacheKey === "function"
      ? transformer.getCacheKey(
        sSource, sPath, this.faOptionsInner( aOptions )
      )
      : "";
  }

  // @implements s-b2m4a7@f29ac23
  // @tested-by #t-2jl1rm
  async fsKeyInnerAsync( sSource, sPath, aOptions ){
    const transformer = this.transformerInner;
    if( transformer === null ){ return "";}
    const aOptionsInner = this.faOptionsInner( aOptions );
    return typeof transformer.getCacheKeyAsync === "function"
      ? await transformer.getCacheKeyAsync( sSource, sPath, aOptionsInner )
      : typeof transformer.getCacheKey === "function"
        ? transformer.getCacheKey( sSource, sPath, aOptionsInner )
        : "";
  }

  // @implements s-m3tqg6@8e17ef1
  // @tested-by #t-n3h5lm
  getCacheKey( sSource, sPath, aOptions ){
    return fsSha1([
      this.fsKeyInner( sSource, sPath, aOptions ),
      sSource,
      sPath,
      fsKeyMapFile( sSource, sPath ),
      aOptions.configString,
      aOptions.instrument ? "instrument" : "",
      sTextSelf
    ].join( "\0" ));
  }

  // @implements s-b2m4a7@f29ac23
  // @tested-by #t-2jl1rm
  async getCacheKeyAsync( sSource, sPath, aOptions ){
    return fsSha1([
      await this.fsKeyInnerAsync( sSource, sPath, aOptions ),
      sSource,
      sPath,
      fsKeyMapFile( sSource, sPath ),
      aOptions.configString,
      aOptions.instrument ? "instrument" : "",
      sTextSelf
    ].join( "\0" ));
  }

  // @implements s-m3tqg6@8e17ef1
  xProcessedInner( sSource, sPath, aOptions ){
    if(
      this.transformerInner !== null
      && typeof this.transformerInner.process !== "function"
    ){
      throw new Error( "spec-coverage: transform requires Jest's async "
        + "transform path: " + sPath );
    }
    return this.transformerInner === null
      ? sSource
      : this.transformerInner.process(
        sSource, sPath, this.faOptionsInner( aOptions )
      );
  }

  // @implements s-b2m4a7@f29ac23
  // @tested-by #t-2jl1rm
  async xProcessedInnerAsync( sSource, sPath, aOptions ){
    if( this.transformerInner === null ){ return sSource;}
    const transformer = this.transformerInner;
    const aOptionsInner = this.faOptionsInner( aOptions );
    return typeof transformer.processAsync === "function"
      ? await transformer.processAsync( sSource, sPath, aOptionsInner )
      : transformer.process( sSource, sPath, aOptionsInner );
  }

  // @implements s-m3tqg6@8e17ef1
  // @tested-by #t-gmxew1
  // @tested-by #t-m3ixxy
  process( sSource, sPath, aOptions ){
    const sInstrumented = aOptions.instrument
      ? fsSourceInstrumented( sSource, sPath, aOptions )
      : null;
    return sInstrumented === null
      ? this.faProcessedThenInstrumented( sSource, sPath, aOptions )
      : faInputForProcessed(
        this.xProcessedInner( sInstrumented, sPath, aOptions ),
        sInstrumented,
        sPath
      );
  }

  // @tested-by #t-wdjqvv
  faProcessedThenInstrumented( sSource, sPath, aOptions ){
    const aInput = faInputForProcessed(
      this.xProcessedInner( sSource, sPath, aOptions ), sSource, sPath
    );
    return aOptions.instrument
      ? faInstrumented({
        aInput, bMapAlways: this.transformerInner === null, sPath, aOptions
      })
      : aInput;
  }

  // @implements s-b2m4a7@f29ac23
  // @tested-by #t-2jl1rm
  async processAsync( sSource, sPath, aOptions ){
    const sInstrumented = aOptions.instrument
      ? fsSourceInstrumented( sSource, sPath, aOptions )
      : null;
    if( sInstrumented !== null ){
      return faInputForProcessed(
        await this.xProcessedInnerAsync( sInstrumented, sPath, aOptions ),
        sInstrumented,
        sPath
      );
    }
    const aInput = faInputForProcessed(
      await this.xProcessedInnerAsync( sSource, sPath, aOptions ), sSource, sPath
    );
    return aOptions.instrument
      ? faInstrumented({
        aInput, bMapAlways: this.transformerInner === null, sPath, aOptions
      })
      : aInput;
  }
}

const fptransformerInner = async ( sPathInner, xConfigInner ) => {
  if( sPathInner === null ){ return null;}
  const xExport = fxExportForModule( require( sPathInner ));
  return typeof xExport.createTransformer === "function"
    ? xExport.createTransformer( xConfigInner )
    : xExport;
};

module.exports = {
  fpluginCounterGuard,
  faOutputForResult,
  async createTransformer({ sPathInner, xConfigInner }){
    return new GuardedTransformer(
      await fptransformerInner( sPathInner, xConfigInner ), xConfigInner
    );
  }
};
