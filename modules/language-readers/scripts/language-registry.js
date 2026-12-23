"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faReaders } = require( "./languages/index" );

// The registry owns language selection and masking. Language-specific parsing
// remains in scripts/languages/<language>.js.
// @implements s-xo7f0b
// @implements s-p54hx2
// @tested-by #it-lrzlmu
// @tested-by #ut-ccwk9v
// #im-39d41cd9
const faCreateLanguageRegistry = ( aDependencies ) => {
  // @implements s-k9xdwy
  // @implements s-82q5dm
  // @implements s-z5m2q7
  // #im-c09c3b8f
  // @tested-by #it-lrzlmu
  // @tested-by #ut-vr8x2a
  // @tested-by #ut-urtj3p
  const maLanguage = faReaders( aDependencies );

  // @implements s-48cda2
  // @implements s-3fzgrr
  // #im-474dd945
  // @tested-by #ut-hp3oum
  // @tested-by #it-lrzlmu
  const faLanguageForPath = ( sPath, sText = "" ) => (
    Array.from( maLanguage.values()).find(( aLanguage ) => (
    typeof aLanguage.fbCanReadPath === "function"
      ? aLanguage.fbCanReadPath( sPath, sText )
      : ( aLanguage.vsExtension || []).some(( sExt ) => sPath.endsWith( sExt ))
    )) || null
  );

  // @implements s-88af36
  // #im-d0e97023
  // @tested-by #ut-dryuhw
  const fsNormalForFile = ( sPath, sText ) => {
    const aLanguage = faLanguageForPath( sPath, sText );
    return aLanguage === null
      ? aDependencies.fsNormal( sText )
      : aLanguage.fsNormal( sPath, sText );
  };

  // @implements s-6h2vqd
  // #im-713ca1be
  // @tested-by #ut-u4e8mi
  // @tested-by #it-lrzlmu
  // @tested-by #ut-6l7oj4
  const ftMaskForPath = ( sText, sPath ) => {
    const aLanguage = faLanguageForPath( sPath, sText );
    if( aLanguage === null ){
      return [ sText, new Set() ];
    }
    const aSource = aLanguage.faSource( sText, sPath );
    return [ aSource.sMasked, aSource.asnComment ];
  };

  // @implements s-7q4m9v
  // @implements s-0abyvp
  // #im-e0a40ba9
  // @tested-by #ut-vpf3ef
  const fbTestPathForLanguage = ( aLanguage, sPath ) => (
    typeof aLanguage.fbIsTestPath === "function"
      ? aLanguage.fbIsTestPath( sPath )
      : new RegExp(
        "\\.test\\.(?:" + ( aLanguage.vsTestSuffix || []).join( "|" ) + ")$"
      )
        .test( sPath )
  );

  // @implements s-1cvro5
  // @tested-by #it-lrzlmu
  // @tested-by #ut-070n42
  // #im-1cf8baa0
  const fvsClassForFile = ( sPath, sText ) => {
    const aLanguage = faLanguageForPath( sPath, sText );
    return aLanguage === null
      ? null
      : aLanguage.fvsClass( sPath, sText );
  };

  // @implements s-ff4f84
  // @implements s-7debe7
  // #im-0f1d9a82
  // @tested-by #ut-8z3eyc
  // @tested-by #ut-q9x1za
  const fbFileForLanguages = ( sPath, vsLanguage, sDirRoot, fsTextAt ) => {
    const vaLanguage = vsLanguage.map(( sLanguage ) => maLanguage.get( sLanguage ))
      .filter( Boolean );
    if( vaLanguage.some(( aLanguage ) => aLanguage.vsExtension.some(( sExt ) => (
      sPath.endsWith( sExt )
    )))){ return true;}
    if( !vaLanguage.some(( aLanguage ) => (
      typeof aLanguage.fbCanReadPath === "function"
    ))){ return false;}
    let sFirstLine = "";
    try{
      if( typeof fsTextAt === "function" ){
        const sText = fsTextAt( sPath );
        if( sText === null ){ return false;}
        sFirstLine = sText.split( "\n", 1 )[ 0 ];
      }
      else{
        let nFd;
        try{
          const vBuffer = Buffer.alloc( 4096 );
          nFd = fs.openSync( path.join( sDirRoot, sPath ), "r" );
          const cRead = fs.readSync( nFd, vBuffer, 0, vBuffer.length, 0 );
          sFirstLine = vBuffer.toString( "utf8", 0, cRead )
            .split( "\n", 1 )[ 0 ];
        } finally {
          if( nFd !== undefined ){ fs.closeSync( nFd );}
        }
      }
    } catch( xError ){
      return false;
    }
    return vaLanguage.some(( aLanguage ) => {
      if( typeof aLanguage.fbCanReadPath !== "function"
        || !aLanguage.fbCanReadPath( sPath, sFirstLine )
      ){ return false;}
      if( !aLanguage.fbRequiresExecutable ){ return true;}
      try{
        return ( fs.statSync( path.join( sDirRoot, sPath )).mode & 0o111 ) !== 0;
      } catch( xError ){
        return false;
      }
    });
  };

  return {
    maLanguage,
    faLanguageForPath,
    fsNormalForFile,
    ftMaskForPath,
    fbTestPathForLanguage,
    fvsClassForFile,
    fbFileForLanguages
  };
};

module.exports = { faCreateLanguageRegistry };
