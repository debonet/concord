"use strict";

const { fvsChangeForInstall }
  = require( "../scripts/concord-hook.js" );

// @proves s-mw4xb6
// @proves s-zv69x7
// @proves s-bir5ui
// @proves s-20ftne
/* {#ut-78z9pt} */ test( "install changes only the hook and Git setting that need it", () => {
  const aAbsent = {
    git: { fSetHooksPath: jest.fn() },
    hook: {
      fbExists: () => false,
      fbExecutable: jest.fn(),
      fWrite: jest.fn(),
      fMakeExecutable: jest.fn()
    }
  };
  expect( fvsChangeForInstall( aAbsent.git, aAbsent.hook, null )).toEqual([
    "wrote .githooks/pre-commit",
    "set core.hooksPath .githooks"
  ]);
  expect( aAbsent.hook.fWrite ).toHaveBeenCalledTimes( 1 );
  expect( aAbsent.hook.fMakeExecutable ).not.toHaveBeenCalled();
  expect( aAbsent.git.fSetHooksPath ).toHaveBeenCalledTimes( 1 );

  const aNeedsExecutable = {
    git: { fSetHooksPath: jest.fn() },
    hook: {
      fbExists: () => true,
      fbExecutable: () => false,
      fWrite: jest.fn(),
      fMakeExecutable: jest.fn()
    }
  };
  expect( fvsChangeForInstall(
    aNeedsExecutable.git, aNeedsExecutable.hook, ".githooks"
  )).toEqual([ "made .githooks/pre-commit executable" ]);
  expect( aNeedsExecutable.hook.fWrite ).not.toHaveBeenCalled();
  expect( aNeedsExecutable.hook.fMakeExecutable ).toHaveBeenCalledTimes( 1 );
  expect( aNeedsExecutable.git.fSetHooksPath ).not.toHaveBeenCalled();

  const aInstalled = {
    git: { fSetHooksPath: jest.fn() },
    hook: {
      fbExists: () => true,
      fbExecutable: () => true,
      fWrite: jest.fn(),
      fMakeExecutable: jest.fn()
    }
  };
  expect( fvsChangeForInstall(
    aInstalled.git, aInstalled.hook, ".githooks"
  )).toEqual([]);
  expect( aInstalled.hook.fWrite ).not.toHaveBeenCalled();
  expect( aInstalled.hook.fMakeExecutable ).not.toHaveBeenCalled();
  expect( aInstalled.git.fSetHooksPath ).not.toHaveBeenCalled();
});
