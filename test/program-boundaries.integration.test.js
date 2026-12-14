"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );
const fsScript = ( sName ) => fs.readFileSync(
  path.join( sDirRepo, "scripts", sName ), "utf8"
);

// @spec specs/command-architecture.md
// @spec specs/build.md
// @proves s-6o60ol
// @proves s-ssquhw
/* {#it-cmmytj} */ test( "canonical map commands expose their own entry handlers", () => {
  [ "diagnostics", "query", "validate", "remap", "clean", "concord-migrate" ]
    .forEach(( sName ) => {
      const aCommand = require( `../scripts/${sName}.js` );
      const sSource = fsScript( `${sName}.js` );
      expect( typeof aCommand.fzMain ).toBe( "function" );
      expect( sSource ).toMatch( /usage: concord / );
      expect( sSource ).not.toContain( 'require( "./concord.js" )' );
    });
});

// @proves s-k4md8p
// @proves s-v7n4cz
/* {#it-lwls1o} */ test( "relationship indexing exposes only its model and no reader or report renderer", () => {
  const aIndex = require( "../scripts/relationship-index.js" );
  const aContext = require( "../scripts/project-relationship-context.js" );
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
  const aAnalysis = require( "../scripts/relationship-analysis.js" );
  const aReportSections = require( "../scripts/diagnostic-sections.js" );
  const aReport = require( "../scripts/diagnostic-rendering.js" );
  const aQuery = require( "../scripts/query-operations.js" );
  const aValidation = require( "../scripts/validation-policy.js" );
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

// @proves s-5b7d2a
/* {#it-o9xk5p} */ test( "only the clean command imports the project-cache removal operation", () => {
  const vsScript = fs.readdirSync( path.join( sDirRepo, "scripts" ))
    .filter(( sName ) => sName.endsWith( ".js" ));
  const vsClearImporter = vsScript.filter(( sName ) => (
    /\{\s*fClearCache\s*\}\s*=\s*require\(\s*["']\.\/parse-cache\.js/
      .test( fsScript( sName ))
  ));
  expect( vsClearImporter ).toEqual([ "clean.js" ]);
  expect( typeof require( "../scripts/parse-cache.js" ).fClearCache )
    .toBe( "function" );
});

/* {#it-t5y7lt} */ test( "supporting libraries expose behavior through explicit functions", () => {
  const aObservations = require( "../scripts/observations.js" );
  const aModularization = require( "../scripts/modularization.js" );
  const aWorklist = require( "../scripts/worklist-page-rendering.js" );
  const aOverlay = require( "../scripts/concord-overlay.js" );
  const aLanguages = require( "../scripts/languages" );
  expect( typeof aObservations.faObservations ).toBe( "function" );
  expect( typeof aModularization.faModules ).toBe( "function" );
  expect( typeof aWorklist.faWorklistPageRenderers ).toBe( "function" );
  expect( typeof aOverlay.faOverlay ).toBe( "function" );
  expect( typeof aLanguages.faReaders ).toBe( "function" );
});
