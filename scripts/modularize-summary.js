"use strict";

// @implements s-hiuha7
// @implements s-yb28n8
// @implements s-4k7klr
// #im-e52c041d
// @tested-by #ut-j28ve3
const fzSummary = ( aOptions, aModules, aState, fWrite ) => {
  if( aOptions.sMode !== "summary" ){ return null; }
  fWrite( JSON.stringify({
    modules: aModules.modules.map(( aModule ) => ({
      id: aModule.id,
      specification_ids: aModule.specification_ids,
      name: aModule.name
    })),
    open_recommendations: aState.vaOpen.length,
    instructions: [
      "For each module with no saved name, ask the model to propose a concise 1-to-4-word name based on its listed specification statements; names stay with the module's anchor implementation group as specifications and other implementation groups change.",
      "Save each accepted name with concord modularize --name <module-id> <name>.",
      "After naming the modules, run concord modularize --next to review recommendations."
    ]
  }, null, 2 ) + "\n" );
  return 0;
};

module.exports = { fzSummary };
