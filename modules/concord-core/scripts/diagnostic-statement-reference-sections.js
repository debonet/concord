"use strict";

const { faDiagnosticMarkerDanglingSections } = require(
  "./diagnostic-marker-dangling-sections.js"
);
const { faDiagnosticStaleLinkFormatting } = require(
  "./diagnostic-stale-link-formatting.js"
);
const { faDiagnosticStaleSiblingSections } = require(
  "./diagnostic-stale-sibling-sections.js"
);
const { faDiagnosticObsoleteSpecSections } = require(
  "./diagnostic-obsolete-spec-sections.js"
);
const { faDiagnosticCodeReferenceSections } = require(
  "./diagnostic-code-reference-sections.js"
);

const faStatementReferenceSections = () => ({
  ...faDiagnosticMarkerDanglingSections(),
  ...faDiagnosticStaleLinkFormatting(),
  ...faDiagnosticStaleSiblingSections(),
  ...faDiagnosticObsoleteSpecSections(),
  ...faDiagnosticCodeReferenceSections()
});

module.exports = { faStatementReferenceSections };
