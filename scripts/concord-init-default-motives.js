"use strict";

const path = require( "path" );

// @implements s-6uzdfj
// @implements s-1hu0gu
// @implements s-k92rq5
// @implements s-pczzx1
// @implements s-rrvq5v
// @implements s-etl4ia
// #im-aac5d305
// @tested-by #it-do4s5n
// @tested-by #it-5pi631
// @tested-by #it-ofpd7p
// @tested-by #ut-1grj0u
// @tested-by #ut-ip4w1j
// @tested-by #ut-rn9trm
const fcDefaultMotiveUpdateForFiles = ( fvsFilesUnder ) => (
  ( sRoot, sPackageRoot, aConfig, fExists, fRead ) => {
    const sDirectory = path.join( "intent", "concord-defaults" );
    const sPackagedDirectory = path.join( sPackageRoot, sDirectory );
    if( !fExists( sPackagedDirectory )){
      return { vaWrite: [], vsChange: [], vsProblem: [], bConfigWrite: false };
    }

    const bCanonical = Object.hasOwn( aConfig, "intent_directories" );
    const bLegacy = Object.hasOwn( aConfig, "dirs_intents" );
    const vsProblem = [];
    const vsChange = [];
    let bConfigWrite = false;
    if( bCanonical && bLegacy ){
      vsProblem.push(
        "concord.json has both intent_directories and dirs_intents"
      );
    }
    else{
      const sKey = bLegacy ? "dirs_intents" : "intent_directories";
      if( aConfig[ sKey ] === undefined ){
        aConfig[ sKey ] = [];
      }
      if( !Array.isArray( aConfig[ sKey ] )){
        vsProblem.push( "concord.json " + sKey + " must be an array" );
      }
      else if( !aConfig[ sKey ].includes( "intent" )){
        aConfig[ sKey ].push( "intent" );
        bConfigWrite = true;
        vsChange.push( "added intent/ to " + sKey );
      }
    }

    const vaWrite = [];
    let vsPackaged;
    try{
      vsPackaged = fvsFilesUnder( sPackageRoot, sDirectory )
        .filter(( sPath ) => sPath.endsWith( ".md" ));
    } catch( xError ){
      return {
        vaWrite, vsChange,
        vsProblem: vsProblem.concat(
          "unable to read packaged default motives: " + xError.message
        ),
        bConfigWrite
      };
    }
    vsPackaged.forEach(( sRelative ) => {
      const sTarget = path.join( sRoot, sRelative );
      if( !fExists( sTarget )){
        vaWrite.push([ sRelative, fRead(
          path.join( sPackageRoot, sRelative ), "utf8"
        ) ]);
        vsChange.push( "installed default motives: " + sRelative );
        return;
      }
      let sCurrent;
      try{ sCurrent = fRead( sTarget, "utf8" );}
      catch( xError ){
        vsProblem.push(
          sRelative + " conflicts with a packaged default motive file"
        );
        return;
      }
      const sPackaged = fRead( path.join( sPackageRoot, sRelative ), "utf8" );
      if( sCurrent !== sPackaged ){
        vsProblem.push(
          sRelative + " conflicts with a packaged default motive file"
        );
      }
    });
    return { vaWrite, vsChange, vsProblem, bConfigWrite };
  }
);

module.exports = { fcDefaultMotiveUpdateForFiles };
