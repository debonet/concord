"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );
const sDirModules = path.join( sDirRepo, "modules" );
const fvaFileUnder = ( sDir, sName ) => {
  if( !fs.existsSync( sDir )){ return []; }
  return fs.readdirSync( sDir, { withFileTypes: true }).flatMap(( aEntry ) => {
    const sPath = path.join( sDir, aEntry.name );
    return aEntry.isFile() && aEntry.name === sName ? [ sPath ]
      : aEntry.isDirectory() ? fvaFileUnder( sPath, sName ) : [];
  });
};
const fsModuleScriptPath = ( sName ) => {
  const vaPath = fs.readdirSync( sDirModules )
    .filter(( sNameModule ) => sNameModule.startsWith( "module-" ))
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
  const aIndex = require( "../modules/module-df1928771e9f36ba/project-index/scripts/relationship-index.js" );
  const aContext = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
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
  const aAnalysis = require( "../modules/module-df1928771e9f36ba/scripts/relationship-analysis.js" );
  const aReportSections = require( "../modules/module-df1928771e9f36ba/scripts/diagnostic-sections.js" );
  const aReport = require( "../modules/module-df1928771e9f36ba/scripts/diagnostic-rendering.js" );
  const aQuery = require( "../modules/module-df1928771e9f36ba/scripts/query-operations.js" );
  const aValidation = require( "../modules/module-df1928771e9f36ba/scripts/validation-policy.js" );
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

// @proves s-c6p2vk
/* {#it-o9xk5p} */ test( "full cache clearing is limited to clean and mutations invalidate files", () => {
  const vaScript = fs.readdirSync( sDirModules )
    .filter(( sName ) => sName.startsWith( "module-" ))
    .flatMap(( sName ) => fs.readdirSync( path.join( sDirModules, sName, "scripts" ))
      .filter(( sFile ) => sFile.endsWith( ".js" ))
      .map(( sFile ) => ({ sName: sFile, sSource: fs.readFileSync(
        path.join( sDirModules, sName, "scripts", sFile ), "utf8"
      )})));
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
  )).map(( aScript ) => aScript.sName );
  expect( vsMutationImporter ).toEqual([
    "concord-move.js", "concord-remove.js", "concord-set.js", "dirty-command.js"
  ]);
  expect( typeof require( "../modules/module-df1928771e9f36ba/project-index/scripts/parse-cache.js" ).fClearCache )
    .toBe( "function" );
});

/* {#it-t5y7lt} */ test( "supporting libraries expose behavior through explicit functions", () => {
  const aObservations = require( "../modules/module-a8976e5bcf0afaf4/scripts/observations.js" );
  const aModuleValidation = require( "../modules/module-df1928771e9f36ba/scripts/module-validation.js" );
  const aWorklist = require( "../modules/module-df1928771e9f36ba/scripts/worklist-page-rendering.js" );
  const aOverlay = require( "../modules/module-df1928771e9f36ba/project-index/scripts/concord-overlay.js" );
  const aLanguages = require( "../modules/module-4a54c738331d3656/scripts/languages" );
  expect( typeof aObservations.faObservations ).toBe( "function" );
  expect( typeof aModuleValidation.faValidateModuleMap ).toBe( "function" );
  expect( typeof aWorklist.faWorklistPageRenderers ).toBe( "function" );
  expect( typeof aOverlay.faOverlay ).toBe( "function" );
  expect( typeof aLanguages.faReaders ).toBe( "function" );
});
