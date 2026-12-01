"use strict";

const { sEnvRun, fvaSourcePositionFrameForStack } = require(
  "./spec-coverage-window.js"
);
const { fInstall: fInstallInvocationContext } = require(
  "./spec-coverage-context.js"
);
const { TestWindows, fbHasUnattributedSourceDelta } = require(
  "./spec-coverage-window-tracker.js"
);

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
  globalThis.__concordCoverageWindowEvent = ( aEvent ) => windows.fEvent( aEvent );
  beforeEach(() => {
    if( !windows.bEventDriven ){ windows.fOpen();}
  });
  afterEach(() => {
    if( !windows.bEventDriven ){ windows.fClose();}
  });
  afterAll(() => windows.fWrite());
}

module.exports = { TestWindows, fbHasUnattributedSourceDelta };
