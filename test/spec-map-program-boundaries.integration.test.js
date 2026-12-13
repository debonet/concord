"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );
const fsScript = ( sName ) => fs.readFileSync(
  path.join( sDirRepo, "scripts", sName ), "utf8"
);

// @spec specs/spec-map-programs.md
// @proves s-6o60ol
/* {#it-cmmytj} */ test( "canonical map commands expose their own entry handlers", () => {
  [ "diagnostics", "query", "validate", "remap", "clean", "concord-migrate" ]
    .forEach(( sName ) => {
      const aCommand = require( `../scripts/${sName}.js` );
      const sSource = fsScript( `${sName}.js` );
      expect( typeof aCommand.fzMain ).toBe( "function" );
      expect( sSource ).toMatch( /usage: concord / );
      expect( sSource ).not.toContain( 'require( "./spec-map.js" )' );
    });
});

// @proves s-vwsyne
/* {#it-lwls1o} */ test( "relationship indexing has a public model API and no report renderer dependency", () => {
  const aIndex = require( "../scripts/spec-map-index.js" );
  const sSource = fsScript( "spec-map-index.js" );
  expect( typeof aIndex.faModel ).toBe( "function" );
  expect( typeof aIndex.faContextModel ).toBe( "function" );
  expect( aIndex.fsReport ).toBeUndefined();
  expect( aIndex.fvsSectionLines ).toBeUndefined();
  expect( sSource ).not.toMatch( /require\(\s*["']\.\/spec-map-report(?:-sections)?\.js/ );
  expect( sSource ).not.toMatch( /process\.(?:stdout|stderr)/ );
});

/* {#it-37ciq8} */ test( "analysis, report, query, and validation responsibilities have distinct modules", () => {
  const aAnalysis = require( "../scripts/spec-map-analysis.js" );
  const aReportSections = require( "../scripts/spec-map-report-sections.js" );
  const aReport = require( "../scripts/spec-map-report.js" );
  const aQuery = require( "../scripts/spec-map-query.js" );
  const aValidation = require( "../scripts/spec-map-validation.js" );
  expect( typeof aAnalysis.faCreateAnalysis ).toBe( "function" );
  expect( typeof aReportSections.faReportSections ).toBe( "function" );
  expect( typeof aReport.fsReport ).toBe( "function" );
  expect( typeof aQuery.faQueryOperations ).toBe( "function" );
  expect( typeof aValidation.faValidationPolicy ).toBe( "function" );
  expect( fsScript( "spec-map-validation.js" )).not.toMatch(
    /require\(\s*["']\.\/spec-map-report(?:-sections)?\.js/
  );
});

// @proves s-6o60ol
/* {#it-vac98b} */ test( "remap and migration transformations stay out of read-only command handlers", () => {
  expect( fsScript( "remap.js" )).toContain(
    'require( "./spec-map-remap.js" )'
  );
  expect( fsScript( "concord-migrate.js" )).toContain(
    'require( "./spec-map-migration.js" )'
  );
  [ "diagnostics.js", "query.js", "validate.js" ].forEach(( sName ) => {
    expect( fsScript( sName )).not.toMatch(
      /require\(\s*["']\.\/spec-map-(?:remap|migration)\.js/
    );
  });
});

// @proves s-5b7d2a
/* {#it-o9xk5p} */ test( "only the clean command imports the project-cache removal operation", () => {
  const vsScript = fs.readdirSync( path.join( sDirRepo, "scripts" ))
    .filter(( sName ) => sName.endsWith( ".js" ));
  const vsClearImporter = vsScript.filter(( sName ) => (
    /\{\s*fClearCache\s*\}\s*=\s*require\(\s*["']\.\/spec-map-cache\.js/
      .test( fsScript( sName ))
  ));
  expect( vsClearImporter ).toEqual([ "clean.js" ]);
  expect( typeof require( "../scripts/spec-map-cache.js" ).fClearCache )
    .toBe( "function" );
});

/* {#it-t5y7lt} */ test( "supporting libraries expose behavior through explicit functions", () => {
  const aObservations = require( "../scripts/spec-map-observations.js" );
  const aModularization = require( "../scripts/modularization.js" );
  const aWorklist = require( "../scripts/spec-map-worklist-page.js" );
  const aOverlay = require( "../scripts/concord-overlay.js" );
  const aLanguages = require( "../scripts/languages" );
  expect( typeof aObservations.faObservations ).toBe( "function" );
  expect( typeof aModularization.faModules ).toBe( "function" );
  expect( typeof aWorklist.faWorklistPageRenderers ).toBe( "function" );
  expect( typeof aOverlay.faOverlay ).toBe( "function" );
  expect( typeof aLanguages.faReaders ).toBe( "function" );
});
