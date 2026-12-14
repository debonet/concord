"use strict";

const { faDiagnosticMarkerSectionFormatting } = require(
  "./diagnostic-marker-section-formatting.js"
);
const { faDiagnosticReferenceSectionFormatting } = require(
  "./diagnostic-reference-section-formatting.js"
);

const faDiagnosticMarkerDanglingSections = () => ({
  ...faDiagnosticMarkerSectionFormatting(),
  ...faDiagnosticReferenceSectionFormatting()
});

module.exports = { faDiagnosticMarkerDanglingSections };
