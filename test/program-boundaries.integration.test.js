"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );
const sDirModules = path.join( sDirRepo, "modules" );
const fvaModuleDirectory = () => JSON.parse( fs.readFileSync(
  path.join( sDirRepo, ".concord/module-map.json" ), "utf8"
)).modules.map(( aModule ) => path.relative( sDirModules,
  path.join( sDirRepo, aModule.directory )));
const fvaFileUnder = ( sDir, sName ) => {
  if( !fs.existsSync( sDir )){ return []; }
  return fs.readdirSync( sDir, { withFileTypes: true }).flatMap(( aEntry ) => {
    const sPath = path.join( sDir, aEntry.name );
    return aEntry.isFile() && aEntry.name === sName ? [ sPath ]
      : aEntry.isDirectory() ? fvaFileUnder( sPath, sName ) : [];
  });
};
const fsModuleScriptPath = ( sName ) => {
  const vaPath = fvaModuleDirectory()
    .flatMap(( sNameModule ) => fvaFileUnder(
      path.join( sDirModules, sNameModule ), sName
    ));
  if( vaPath.length !== 1 ){
    throw new Error( `expected one module script ${sName}, found ${vaPath.length}` );
  }
  return vaPath[ 0 ];
};
const fsScript = ( sName ) => fs.readFileSync( fsModuleScriptPath( sName ), "utf8" );
const faScript = ( sName ) => require( fsModuleScriptPath( sName ));

// @spec specs/command-architecture.md
// @spec specs/build.md
// @proves s-6o60ol
// @proves s-ssquhw
// @proves s-bf118e
// @proves s-887d80
/* {#it-cmmytj} */ test( "canonical map commands expose their own entry handlers", () => {
  [ "diagnostics", "query", "validate", "remap", "clean", "concord-migrate",
    "propose-modules", "validate-modules" ]
    .forEach(( sName ) => {
      const aCommand = faScript( `${sName}.js` );
      const sSource = fsScript( `${sName}.js` );
      expect( typeof aCommand.fzMain ).toBe( "function" );
      expect( sSource ).toMatch( /usage: concord / );
      expect( sSource ).not.toContain( 'require( "./concord.js" )' );
    });
});

// @proves s-k4md8p
// @proves s-v7n4cz
/* {#it-lwls1o} */ test( "relationship indexing exposes only its model and no reader or report renderer", () => {
  const aIndex = require( "../modules/project-index/scripts/relationship-index.js" );
  const aContext = require( "../modules/project-index/scripts/project-relationship-context.js" );
  const sSource = fsScript( "relationship-index.js" );
  expect( typeof aIndex.faModel ).toBe( "function" );
  expect( Object.keys( aIndex )).toEqual([ "faModel" ]);
  expect( typeof aContext.faContextModel ).toBe( "function" );
  expect( Object.keys( aContext )).toEqual([ "faContextModel" ]);
  expect( sSource ).not.toMatch(
    /require\(\s*["']\.\/project-source-reader\.js/
  );
  expect( aIndex.fsReport ).toBeUndefined();
  expect( aIndex.fvsSectionLines ).toBeUndefined();
  expect( sSource ).not.toMatch( /require\(\s*["']\.\/diagnostic-(?:rendering|sections)\.js/ );
  expect( sSource ).not.toMatch( /process\.(?:stdout|stderr)/ );
});

/* {#it-37ciq8} */ test( "analysis, report, query, and validation responsibilities have distinct modules", () => {
  const aAnalysis = require( "../modules/concord-core/scripts/relationship-analysis.js" );
  const aReportSections = require( "../modules/concord-core/scripts/diagnostic-sections.js" );
  const aReport = require( "../modules/concord-core/scripts/diagnostic-rendering.js" );
  const aQuery = require( "../modules/concord-core/scripts/query-operations.js" );
  const aValidation = require( "../modules/concord-core/scripts/validation-policy.js" );
  expect( typeof aAnalysis.faCreateAnalysis ).toBe( "function" );
  expect( typeof aReportSections.faReportSections ).toBe( "function" );
  expect( typeof aReport.fsReport ).toBe( "function" );
  expect( typeof aQuery.faQueryOperations ).toBe( "function" );
  expect( typeof aValidation.faValidationPolicy ).toBe( "function" );
  expect( fsScript( "validation-policy.js" )).not.toMatch(
    /require\(\s*["']\.\/diagnostic-(?:rendering|sections)\.js/
  );
});

// @proves s-kfjm7a
// @proves s-otio7w
// @proves s-1k8w4c
/* {#it-vac98b} */ test( "remap and migration transformations stay out of read-only command handlers", () => {
  expect( fsScript( "remap.js" )).toContain(
    'require( "./artifact-remapping.js" )'
  );
  expect( fsScript( "concord-migrate.js" )).toContain(
    'require( "./artifact-split-parts.js" )'
  );
  [ "diagnostics.js", "query.js", "validate.js" ].forEach(( sName ) => {
    expect( fsScript( sName )).not.toMatch(
      /require\(\s*["']\.\/(?:artifact-remapping|artifact-split-parts)\.js/
    );
  });
});

// @proves s-bnd020
// @proves s-bnd021
/* {#it-o9xk5p} */ test( "full cache clearing is limited to clean and mutations invalidate files", () => {
  const vaScript = fvaModuleDirectory()
    .flatMap(( sName ) => {
      const sDirScripts = path.join( sDirModules, sName, "scripts" );
      return fs.existsSync( sDirScripts ) ? fs.readdirSync( sDirScripts )
      .filter(( sFile ) => sFile.endsWith( ".js" ))
      .map(( sFile ) => ({ sName: sFile, sSource: fs.readFileSync(
        path.join( sDirScripts, sFile ), "utf8"
      )})) : [];
    });
  const vsClearImporter = vaScript.filter(( aScript ) => (
    /\{\s*fClearCache\s*\}\s*=\s*require\(\s*["'][^"']*parse-cache\.js/
      .test( aScript.sSource )
  ));
  expect( vsClearImporter.map(( aScript ) => aScript.sName )).toEqual([
    "clean.js"
  ]);
  const asMutationCommand = new Set([
    "concord-move.js", "concord-remove.js", "concord-set.js", "dirty-command.js"
  ]);
  const vsMutationImporter = vaScript.filter(( aScript ) => (
    asMutationCommand.has( aScript.sName )
      && /fInvalidateCachedFiles/u.test( aScript.sSource )
  )).map(( aScript ) => aScript.sName ).sort();
  expect( vsMutationImporter ).toEqual([
    "concord-move.js", "concord-remove.js", "concord-set.js", "dirty-command.js"
  ]);
  expect( typeof require( "../modules/project-index/scripts/parse-cache.js" ).fClearCache )
    .toBe( "function" );
});

/* {#it-t5y7lt} */ test( "supporting libraries expose behavior through explicit functions", () => {
  const aObservations = require( "../modules/observations/scripts/observations.js" );
  const aModuleValidation = require( "../modules/concord-core/scripts/module-validation.js" );
  const aWorklist = require( "../modules/concord-core/scripts/worklist-page-rendering.js" );
  const aOverlay = require( "../modules/project-index/scripts/concord-overlay.js" );
  const aLanguages = require( "../modules/language-readers/scripts/languages" );
  expect( typeof aObservations.faObservations ).toBe( "function" );
  expect( typeof aModuleValidation.faValidateModuleMap ).toBe( "function" );
  expect( typeof aWorklist.faWorklistPageRenderers ).toBe( "function" );
  expect( typeof aOverlay.faOverlay ).toBe( "function" );
  expect( typeof aLanguages.faReaders ).toBe( "function" );
});
