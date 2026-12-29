"use strict";

const path = require( "path" );
const fs = require( "fs" );
const { builtinModules } = require( "module" );
const { faDependenciesForPath } = require( "../../language-readers/scripts/languages/index" );
const { fvaWalkProjectPaths } = require( "../../project-index/scripts/project-path-walking.js" );
const { fss } = require( "./modularization-common.js" );
const vsNonSourceExtension = new Set([
  ".md", ".markdown", ".json", ".yaml", ".yml", ".toml", ".txt", ".csv"
]);
const vsBuiltin = new Set( builtinModules.flatMap(( sName ) => {
  const sClean = sName.replace( /^node:/, "" );
  return [ sClean, "node:" + sClean ];
}));
const fsExternalKind = ( sSpecifier ) => {
  const sClean = sSpecifier.replace( /^node:/, "" );
  if( vsBuiltin.has( sSpecifier ) || vsBuiltin.has( sClean )
    || Array.from( vsBuiltin ).some(( sName ) => (
      !sName.startsWith( "node:" ) && sClean.startsWith( sName + "/" )
    ))
  ){
    return "runtime built-in";
  }
  return "external package";
};

// @implements s-6qboe1
// @implements s-5rqkvi
// @implements s-t28pi4
// @implements s-rtzxif
// @implements s-mivaqb
// @implements s-a9m6k3
// @implements s-v7qc2x
// @implements s-6g7x4r
// @implements s-6g7x4s
// @implements s-6g7x5i
// @implements s-4z8c1v
// #im-d45ff11a
// @tested-by #ut-sq7csn
// @tested-by #ut-zp7w2c
// @tested-by #ut-4lmn6z
// @tested-by #ut-gpr016
// @tested-by #ut-gitpr2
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
  const aFiles = aModel.aFiles;
  const vaChild = ( aFiles?.aConfig?.child_projects || []).map(( aChild ) => {
    const sRoot = path.resolve( aFiles.sDirRoot, aChild.path );
    let aConfig = {}, aMap = null;
    try{ aConfig = JSON.parse( fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" )); }
    catch{}
    try{ aMap = JSON.parse( fs.readFileSync( path.join( sRoot, ".concord", "module-map.json" ), "utf8" )); }
    catch{}
    return { ...aChild, aMap, vsFile: new Set( fvaWalkProjectPaths(
      sRoot,
      Array.isArray( aConfig.read_directories ) ? aConfig.read_directories : [ "." ],
      Array.isArray( aConfig.ignored_directories ) ? aConfig.ignored_directories
        : [ ".git", "node_modules", "tmp" ]
    )) };
  });
  const vaDependency = [], vaProjectDependency = [], vaUnexamined = [], vaExternal = [];
  const vsParsedCodePath = new Set();
  const vsImplementationPath = new Set(( aModel.aLines?.vaImplements || [])
    .filter(( aRef ) => aRef.sReason === null && aRef.sId)
    .map(( aRef ) => path.posix.normalize(
      ( aRef.sPathCode || aRef.sPath ).replace( /\\/g, "/" )
    )));
  const fCandidates = ( sBase, vsAvailable = vsProjectPath ) => {
    const sClean = path.posix.normalize( sBase );
    const vaExact = vsAvailable.has( sClean ) ? [ sClean ] : [];
    if( path.posix.extname( sClean ) !== "" ){ return vaExact; }
    const sPrefix = sClean + ".";
    const sIndexPrefix = sClean.endsWith( "/" ) ? sClean : sClean + "/";
    return fss( vaExact.concat( Array.from( vsAvailable ).filter(( sPath ) => (
      sPath.startsWith( sPrefix )
      || /^index\.[^/]+$/.test( sPath.slice( sIndexPrefix.length ))
        && sPath.startsWith( sIndexPrefix )
    ))));
  };
  vaCode.forEach(( aFile ) => {
    const sPath = path.posix.normalize( aFile.sPath.replace( /\\/g, "/" ));
    if( !vsImplementationPath.has( sPath )){ return; }
    const aRead = faDependenciesForPath( aFile.sText, sPath );
    if( aRead.bParsed ){ vsParsedCodePath.add( sPath ); }
    const sExtension = path.posix.extname( sPath ).toLowerCase();
    const bNonSourceArtifact = vsNonSourceExtension.has( sExtension )
      || sExtension === "" && !/^\s*#!/.test( aFile.sText || "" );
    if( !bNonSourceArtifact ){
      ( aRead.vaUnexamined || []).forEach(( aItem ) => vaUnexamined.push({
        path: sPath, ...aItem
      }));
    }
    ( aRead.vaDependency || []).forEach(( aItem ) => {
      const sSpecifier = aItem.sSpecifier || "";
      const bImplicitLocal = [ "CSS @import", "HTML script src",
        "HTML stylesheet href" ].includes( aItem.sKind );
      if( !bImplicitLocal && !sSpecifier.startsWith( "./" )
        && !sSpecifier.startsWith( "../" ) && !sSpecifier.startsWith( "/" )
      ){
        vaExternal.push({ path: sPath, ...aItem,
          sExternalKind: fsExternalKind( sSpecifier ) });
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
        const aChild = vaChild.find(( aEntry ) => (
          sTarget === aEntry.path
          || sTarget.startsWith( aEntry.path.replace( /\/$/u, "" ) + "/" )
        ));
        if( aChild ){
          const sRelativeTarget = path.posix.relative( aChild.path, sTarget );
          const vsChildTarget = fCandidates( sRelativeTarget, aChild.vsFile );
          if( vsChildTarget.length === 1 ){
            const vaOwner = Array.isArray( aChild.aMap?.modules )
              && aChild.aMap.modules.length
              ? aChild.aMap.modules.filter(( aModule ) => (
              vsChildTarget[ 0 ] === aModule.directory
              || vsChildTarget[ 0 ].startsWith( aModule.directory.replace( /\/$/u, "" ) + "/" )
              || ( aModule.source_files || []).includes( vsChildTarget[ 0 ] )
              ))
              : [{ id: null, name: "Whole Project (implicit)" }];
            if( vaOwner.length === 1 ){
              vaProjectDependency.push({ path: sPath,
                target_path: path.posix.join( aChild.path, vsChildTarget[ 0 ]),
                project_id: aChild.project_id, target_module_id: vaOwner[ 0 ].id,
                target_module_name: vaOwner[ 0 ].name || null,
                specifier: sSpecifier, line: aItem.nLine, kind: aItem.sKind });
              return;
            }
            vaUnexamined.push({ path: sPath, ...aItem,
              sReason: `local dependency ${sSpecifier} resolves inside child ${aChild.project_id} but not to exactly one child module` });
            return;
          }
        }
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
    vaExternal: vaExternal.sort(( aA, aB ) => (
      JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))
    )),
    vaDependency: vaDependency.sort(( aA, aB ) => (
      JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))
    )),
    vaProjectDependency: vaProjectDependency.sort(( aA, aB ) => (
      JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))
    )),
    vaUnexamined: vaUnexamined.sort(( aA, aB ) => (
      JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))
    ))
  };
};

module.exports = { faDependenciesByFile };
