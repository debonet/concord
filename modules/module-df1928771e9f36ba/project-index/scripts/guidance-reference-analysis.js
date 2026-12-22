"use strict";

const { faGuidanceReferenceAt } = require(
  "./guidance-reference-at.js"
);
const { faGuidanceReferenceForFile } = require(
  "./guidance-reference-file.js"
);
const { faGuidanceReferenceForScript } = require(
  "./guidance-reference-script.js"
);
const { faGuidanceReferenceResolved } = require(
  "./guidance-reference-resolved.js"
);

const faGuidanceReferenceAnalysis = ( aInput = {} ) => {
  const faLanguageForPath = aInput.faLanguageForPath || (() => null);
  const faFollowsAt = faGuidanceReferenceAt({ faLanguageForPath });
  return {
    faFollowsAt,
    fvaFollowsForFile: faGuidanceReferenceForFile( aInput ),
    fvaFollowsForScript: faGuidanceReferenceForScript({
      ...aInput,
      faLanguageForPath,
      faFollowsAt
    }),
    faFollowsResolved: faGuidanceReferenceResolved( aInput )
  };
};

module.exports = { faGuidanceReferenceAnalysis };
