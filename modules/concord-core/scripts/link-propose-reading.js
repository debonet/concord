"use strict";

const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsPosix } = require( "./spec-coverage-collect.js" );
const { faImplementationReferenceParsing } = require(
  "../../project-index/scripts/implementation-reference-parsing.js"
);
const {
  fvaCodeReferenceResolved,
  faResolvedForCodeRef,
  faResolvedForTestedByRef
} = require( "../../project-index/scripts/implementation-reference-resolution.js" );
const { faLineForId } = require( "../../project-index/scripts/artifact-target-resolution.js" );
const { fvaRegionScope } = require( "../../project-index/scripts/implementation-region-index.js" );
const {
  CoverageReader, LoadGraph, EvidenceReader, faExecution,
  faTestUnitExecution
} = require( "./link-propose-evidence.js" );

// @implements s-a97mv3
// @tested-by #it-y5n4kd
// @tested-by #ut-rtuk4i
// #im-6549db55
class ProjectReading {
  constructor( sDirRoot ){
    const aContext = faContextModel( sDirRoot, { bUseParseCache: false });
    if( aContext.sProblem !== null ){
      this.sProblem = aContext.sProblem;
      return;
    }
    const { reader, aModel } = aContext;
    const vaSpec = reader.fvaSpec();
    const vaTest = reader.fvaTest();
    this.sDirRoot = sDirRoot;
    this.sProblem = null;
    this.aConfig = reader.aConfig;
    this.aModel = aModel;
    this.faLanguageForPath = reader.faLanguageForPath;
    this.fvaCodeReferenceForFile = faImplementationReferenceParsing({
      faLanguageForPath: reader.faLanguageForPath,
      fvaRegionScope,
      fsPosix
    }).fvaCodeReferenceForFile;
    this.fvaCodeReferenceResolved = ( aModel ) => fvaCodeReferenceResolved(
      aModel,
      {
        fvaCodeReferenceForFile: this.fvaCodeReferenceForFile,
        faResolvedForCodeRef,
        faResolvedForTestedByRef,
        faLineForId
      }
    );
    this.ftMaskForPath = reader.ftMaskForPath;
    this.asTextForPath = new Map( vaTest.concat( aModel.vaCode ).map((
      aFile
    ) => [ fsPosix( aFile.sPath ), aFile.sText ]));
    this.vsPathImpl = aModel.vaCode
      .map(( aFile ) => fsPosix( aFile.sPath ))
      .sort();
    this.vsPathSpec = vaSpec.map(( aSpec ) => fsPosix( aSpec.sPath ));
    this.aMeasurement = undefined;
    this.evidence = null;
  }

  fsPathRel( sArg ){
    return fsPosix( path.relative(
      this.sDirRoot, path.resolve( this.sDirRoot, sArg )
    ));
  }

  faMeasurement(){
    if( this.aMeasurement === undefined ){
      this.aMeasurement = new CoverageReader( this.sDirRoot ).faMeasurement();
    }
    return this.aMeasurement;
  }

  fEvidence(){
    if( this.evidence !== null ){ return this.evidence;}
    const graph = new LoadGraph(
      this.sDirRoot, this.aConfig.vsDirIgnored, this.asTextForPath,
      {
        ftMaskForPath: this.ftMaskForPath,
        faLanguageForPath: this.faLanguageForPath
      }
    );
    this.evidence = new EvidenceReader({
      aModel: this.aModel,
      graph,
      aTestExecution: faTestUnitExecution(
        this.faMeasurement(), this.aModel,
        ( sPath ) => graph.fsText( sPath ), new Set( this.vsPathImpl )
      ),
      aExecution: faExecution(
        this.faMeasurement(),
        this.aModel,
        ( sPath ) => graph.fsText( sPath ),
        new Set( this.vsPathImpl )
      ),
      vsPathImpl: this.vsPathImpl
    });
    return this.evidence;
  }
}

module.exports = { ProjectReading };
