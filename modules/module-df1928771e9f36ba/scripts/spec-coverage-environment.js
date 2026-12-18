"use strict";

const {
  sEnvRun,
  sEnvEnvironment,
  sEnvV8
} = require( "./spec-coverage-window.js" );
const ChildWatch = require( "./spec-coverage-child-watch.js" );

const fclsInner = () => {
  const xModule = require(
    process.env[ sEnvEnvironment ] || "jest-environment-node"
  );
  return xModule.TestEnvironment || xModule.default || xModule;
};

const clsInner = fclsInner();

class CoverageEnvironment extends clsInner {
  constructor( aConfig, aContext ){
    super( aConfig, aContext );
    this.watch = process.env[ sEnvRun ]
      ? new ChildWatch( process.env[ sEnvRun ], aContext.testPath )
      : null;
    if( this.watch !== null ){ this.watch.xGlobal = this.global;}
  }

  async setup(){
    await super.setup();
    if( this.watch === null ){ return;}
    this.watch.fInstall();
    this.global.process.env[ sEnvV8 ] = this.watch.sDirV8;
  }

  async teardown(){
    if( this.watch !== null ){
      this.watch.fRestore();
      this.watch.fWrite();
    }
    await super.teardown();
  }

// @implements s-bfp0se
// #im-3e485b9e
// @tested-by #ut-6xl3nm
  async handleTestEvent( aEvent, aState ){
    if( this.watch !== null ){ this.watch.fEvent( aEvent.name, this.global );}
    if( typeof this.global.__concordCoverageWindowEvent === "function" ){
      this.global.__concordCoverageWindowEvent( aEvent );
    }
    if( typeof super.handleTestEvent === "function" ){
      await super.handleTestEvent( aEvent, aState );
    }
  }
}

module.exports = CoverageEnvironment;
module.exports.ChildWatch = ChildWatch;
