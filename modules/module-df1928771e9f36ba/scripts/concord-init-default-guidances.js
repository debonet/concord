"use strict";

const path = require( "path" );
const fs = require( "fs" );

// @implements s-770aa4
// @implements s-f82694
// @implements s-41fe18
// @implements s-78d0d7
// @implements s-fb2be8
// @implements s-53bba1
// @implements s-79c54d
// @implements s-f81o2l
// @implements s-08fa10
// @implements s-2dc54f
// @implements s-1c92e8
// @implements s-7p4m2k
// #im-aac5d305
// @tested-by #it-do4s5n
// @tested-by #it-5pi631
// @tested-by #it-ofpd7p
// @tested-by #ut-1grj0u
// @tested-by #ut-ip4w1j
// @tested-by #ut-rn9trm
// @tested-by #ut-62e636
// @tested-by #ut-249fad
// @tested-by #ut-86h2xx
// @tested-by #ut-86h2ya
// @tested-by #ut-86h2yc
// @tested-by #ut-86h2yd
const fcDefaultGuidanceUpdateForFiles = ( fvsFilesUnder ) => (
  ( sRoot, sPackageRoot, aConfig, fExists, fRead, fMkdir = fs.mkdirSync ) => {
    const sDirectory = path.join( "guidance", "concord-defaults" );
    const sPackagedDirectory = path.join( sPackageRoot, sDirectory );
    if( !fExists( sPackagedDirectory )){
      return {
        vaWrite: [], vsChange: [],
        vsProblem: [ "packaged default guidance directory is missing: " + sDirectory ],
        bConfigWrite: false
      };
    }

    let vsPackaged;
    try{
      vsPackaged = fvsFilesUnder( sPackageRoot, sDirectory )
        .filter(( sPath ) => sPath.endsWith( ".md" ));
    } catch( xError ){
      return {
        vaWrite: [], vsChange: [],
        vsProblem: [
          "unable to read packaged default guidance: " + xError.message
        ],
        bConfigWrite: false
      };
    }

    const vsProblem = [];
    const vsChange = [];
    let bConfigWrite = false;
    const fEnsureDirectory = ( sCanonical, sLegacy, sDirectoryName ) => {
      const bCanonical = Object.hasOwn( aConfig, sCanonical );
      const bLegacy = Object.hasOwn( aConfig, sLegacy );
      if( bCanonical && bLegacy ){
        vsProblem.push( "concord.json has both " + sCanonical + " and " + sLegacy );
        return;
      }
      const sKey = bLegacy ? sLegacy : sCanonical;
      if( aConfig[ sKey ] === undefined ){
        aConfig[ sKey ] = [];
      }
      if( !Array.isArray( aConfig[ sKey ] )){
        vsProblem.push( "concord.json " + sKey + " must be an array" );
      }
      else if( !aConfig[ sKey ].includes( sDirectoryName )){
        aConfig[ sKey ].push( sDirectoryName );
        bConfigWrite = true;
        vsChange.push( "added " + sDirectoryName + "/ to " + sKey );
      }
      if( Array.isArray( aConfig[ sKey ])
        && aConfig[ sKey ].includes( sDirectoryName )){
        try{
          fMkdir( path.join( sRoot, sDirectoryName ), { recursive: true });
        } catch( xError ){
          vsProblem.push( sDirectoryName + " exists but is not a directory" );
        }
      }
    };
    fEnsureDirectory( "intent_directories", "dirs_intents", "intent" );
    fEnsureDirectory( "guidance_directories", "dirs_guidance", "guidance" );

    const vaWrite = [];
    vsPackaged.forEach(( sRelative ) => {
      const sTarget = path.join( sRoot, sRelative );
      if( !fExists( sTarget )){
        vaWrite.push([ sRelative, fRead(
          path.join( sPackageRoot, sRelative ), "utf8"
        ) ]);
        vsChange.push( "installed default guidance: " + sRelative );
        return;
      }
      let sCurrent;
      try{ sCurrent = fRead( sTarget, "utf8" );}
      catch( xError ){
        vsProblem.push(
          sRelative + " conflicts with a packaged default guidance file"
        );
        return;
      }
      const sPackaged = fRead( path.join( sPackageRoot, sRelative ), "utf8" );
      if( sCurrent !== sPackaged ){
        vsProblem.push(
          sRelative + " conflicts with a packaged default guidance file"
        );
      }
    });
    return { vaWrite, vsChange, vsProblem, bConfigWrite };
  }
);

module.exports = { fcDefaultGuidanceUpdateForFiles };
