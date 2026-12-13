"use strict";

const path = require( "path" );
const { fsSha1 } = require( "./spec-coverage-window.js" );
const { fpluginCounterGuard, sTextSelf: sGuardText } = require(
  "./spec-coverage-transform-guard.js"
);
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

const sTextSelf = require( "fs" ).readFileSync( __filename, "utf8" )
  + sGuardText;

// @implements s-m3tqg6
// @implements s-poh5ca
// #im-9efa2d1d
// @tested-by #ut-eynsyh
// @tested-by #ut-td4pld
// @tested-by #it-bccvt4
// @tested-by #it-h5zbrq
// @tested-by #it-mqkual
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

// @implements s-m3tqg6
// @tested-by #it-h5zbrq
// @tested-by #it-mqkual
// @tested-by #ut-bcdyma
// #im-e412bf25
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

// @implements s-m3tqg6
// #im-c630f6eb
// @tested-by #ut-kou376
// @tested-by #ut-70xcgd
const faOutputForResult = ( aResult, aInput ) => (
  aResult && typeof aResult.code === "string"
    ? { code: aResult.code, map: aResult.map || null }
    : aInput
);

// @implements s-m3tqg6
// #im-6c5d4b3b
// @tested-by #ut-g2oxmf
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

// @implements s-ybkabd
// @tested-by #ut-3gel76
// @tested-by #it-148gnx
// @tested-by #ut-mqr1w6
// #im-4d5f5fb0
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

// @implements s-m3tqg6
// @tested-by #it-h5zbrq
// @tested-by #it-mqkual
// @tested-by #ut-cxr0nv
// #im-5e785d34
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

// @implements s-q0tjx6
// #im-c5db36dc
// @tested-by #ut-dbote1
// @tested-by #ut-iurvgw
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

  async xProcessedInnerAsync( sSource, sPath, aOptions ){
    if( this.transformerInner === null ){ return sSource;}
    const transformer = this.transformerInner;
    const aOptionsInner = this.faOptionsInner( aOptions );
    return typeof transformer.processAsync === "function"
      ? await transformer.processAsync( sSource, sPath, aOptionsInner )
      : transformer.process( sSource, sPath, aOptionsInner );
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
