"use strict";

// @implements s-rb92h1
// #im-35632ec6
// @tested-by #ut-dg3gd6
// @tested-by #it-p1519m
const fnReportHookRefusal = ( aHook, sRoot, vsChange, fWrite ) => {
  if( aHook.error !== undefined || aHook.status !== 0 ){
    const sHookOutput = [ aHook.stdout, aHook.stderr ].filter( Boolean ).join( "" );
    fWrite( "Concord setup files are ready in " + sRoot + "\n"
      + vsChange.map(( s ) => "  " + s).join( "\n" ) + "\n"
      + sHookOutput
      + "concord init: setup is incomplete; resolve the reported issue and rerun `concord init`.\n"
    );
    return 1;
  }
  return 0;
};

module.exports = { fnReportHookRefusal };
