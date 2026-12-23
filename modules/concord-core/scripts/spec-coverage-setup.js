"use strict";

const { sEnvRun, fvaSourcePositionFrameForStack } = require(
  "./spec-coverage-window.js"
);
const { fInstall: fInstallInvocationContext } = require(
  "./spec-coverage-context.js"
);
const { TestWindows } = require( "./spec-coverage-window-tracker.js" );

// @implements s-k4mz2p
// @tested-by #ut-9z4d2a
// #im-6c8d4e2a
const fOpenWindowIfNeeded = ( windows ) => {
  if( !windows.bEventDriven ){ windows.fOpen();}
};
const fCloseWindowIfNeeded = ( windows ) => {
  if( !windows.bEventDriven ){ windows.fClose();}
};
const fInstallWindowHooks = ( fBeforeEach, fAfterEach, windows ) => {
  fBeforeEach( fOpenWindowIfNeeded.bind( null, windows ));
  fAfterEach( fCloseWindowIfNeeded.bind( null, windows ));
};

if( process.env[ sEnvRun ] ){
  fInstallInvocationContext(
    globalThis,
    expect.getState().testPath,
    fvaSourcePositionFrameForStack
  );
}

if( process.env[ sEnvRun ] ){
  const windows = new TestWindows();
  windows.sDirRun = process.env[ sEnvRun ];
  fInstallWindowHooks( beforeEach, afterEach, windows );
  globalThis.__concordCoverageWindowEvent = ( aEvent ) => windows.fEvent( aEvent );
  // @implements s-6q4w9e
  // @tested-by #ut-6r2m9k
  // #im-fbe57f83
  globalThis.__concordCoverageRegisterDynamicSource = ( sPath, fFlush ) => (
    windows.fRegisterDynamicSource( sPath, fFlush )
  );
  afterAll(() => windows.fWrite());
}

module.exports = {
  TestWindows, fOpenWindowIfNeeded, fCloseWindowIfNeeded, fInstallWindowHooks
};
