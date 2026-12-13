"use strict";

const path = require( "path" );
const { faDependenciesForPath } = require( "./languages" );
const { fss } = require( "./modularization-common.js" );

// @implements s-6qboe1
// @implements s-5rqkvi
// @implements s-t28pi4
// @implements s-rtzxif
// @implements s-mivaqb
// #im-d45ff11a
// @tested-by #ut-hjzlqk
// @tested-by #ut-sq7csn
const faDependenciesByFile = ( aModel ) => {
  const fvsProjectPath = () => {
    const aFiles = aModel.aFiles;
    if( typeof aFiles?.fvsPathFile !== "function" ){ return []; }
    const aConfig = aFiles.aConfig || {};
    const vsDir = ( aConfig.vsDirRead || []).concat(
      ( aConfig.vaSuite || []).flatMap(( aSuite ) => aSuite.vsDir || [])
    );
    return fss( vsDir.flatMap(( sDir ) => aFiles.fvsPathFile( sDir ))
      .map(( sPath ) => path.posix.normalize( sPath.replace( /\\/g, "/" ))));
  };
  const vaCode = aModel.vaCode || [];
  const vsProjectPath = new Set( vaCode.map(( aFile ) => (
    path.posix.normalize( aFile.sPath.replace( /\\/g, "/" ))
  )).concat( fvsProjectPath()));
  const maFile = new Map( vaCode.map(( aFile ) => [
    path.posix.normalize( aFile.sPath.replace( /\\/g, "/" )), aFile
  ]));
  const vaDependency = [], vaUnexamined = [], vsParsedCodePath = new Set();
  const fCandidates = ( sBase ) => {
    const sClean = path.posix.normalize( sBase );
    const vaExact = vsProjectPath.has( sClean ) ? [ sClean ] : [];
    if( path.posix.extname( sClean ) !== "" ){ return vaExact; }
    const sPrefix = sClean + ".";
    const sIndexPrefix = sClean.endsWith( "/" ) ? sClean : sClean + "/";
    return fss( vaExact.concat( Array.from( vsProjectPath ).filter(( sPath ) => (
      sPath.startsWith( sPrefix )
      || /^index\\.[^/]+$/.test( sPath.slice( sIndexPrefix.length ))
        && sPath.startsWith( sIndexPrefix )
    ))));
  };
  vaCode.forEach(( aFile ) => {
    const sPath = path.posix.normalize( aFile.sPath.replace( /\\/g, "/" ));
    const aRead = faDependenciesForPath( aFile.sText, sPath );
    if( aRead.bParsed ){ vsParsedCodePath.add( sPath ); }
    ( aRead.vaUnexamined || []).forEach(( aItem ) => vaUnexamined.push({
      path: sPath, ...aItem
    }));
    ( aRead.vaDependency || []).forEach(( aItem ) => {
      const sSpecifier = aItem.sSpecifier || "";
      const bImplicitLocal = [ "CSS @import", "HTML script src",
        "HTML stylesheet href" ].includes( aItem.sKind );
      if( !bImplicitLocal && !sSpecifier.startsWith( "./" )
        && !sSpecifier.startsWith( "../" ) && !sSpecifier.startsWith( "/" )
      ){
        vaUnexamined.push({ path: sPath, ...aItem,
          sReason: `external dependency ${sSpecifier}` });
        return;
      }
      const sTargetName = sSpecifier.split( /[?#]/, 1 )[ 0 ];
      const sTarget = sTargetName.startsWith( "/" )
        ? path.posix.normalize( sTargetName.slice( 1 ))
        : path.posix.normalize( path.posix.join(
          path.posix.dirname( sPath ), sTargetName
        ));
      const vsTarget = fCandidates( sTarget );
      if( vsTarget.length !== 1 ){
        vaUnexamined.push({ path: sPath, ...aItem,
          sReason: vsTarget.length === 0
            ? sTarget.startsWith( "../" )
              ? `local dependency ${sSpecifier} resolves outside the project`
              : `local dependency ${sSpecifier} does not resolve to a project file`
            : `local dependency ${sSpecifier} resolves ambiguously`
        });
        return;
      }
      if( !maFile.has( vsTarget[ 0 ] )){
        vaUnexamined.push({ path: sPath, ...aItem,
          sReason: `local dependency ${sSpecifier} resolves to a file with no Concord code reader`
        });
        return;
      }
      vaDependency.push({ path: sPath, target_path: vsTarget[ 0 ],
        specifier: sSpecifier, line: aItem.nLine, kind: aItem.sKind });
    });
  });
  return {
    vsParsedCodePath,
    vaDependency: vaDependency.sort(( aA, aB ) => (
      JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))
    )),
    vaUnexamined: vaUnexamined.sort(( aA, aB ) => (
      JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))
    ))
  };
};

module.exports = { faDependenciesByFile };
