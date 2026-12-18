"use strict";

const {
  faQueryWorklistResetOperations
} = require( "./query-worklist-reset.js" );
const {
  faQueryWorklistSelectionOperations
} = require( "./query-worklist-selection.js" );
const {
  faQueryWorklistCommandOperations
} = require( "./query-worklist-command.js" );

const faQueryWorklistOperations = ( a ) => {
  const aReset = faQueryWorklistResetOperations( a );
  const aSelection = faQueryWorklistSelectionOperations({ ...a, ...aReset });
  const aCommand = faQueryWorklistCommandOperations({ ...a, ...aSelection });
  return { ...aReset, ...aSelection, ...aCommand };
};

module.exports = { faQueryWorklistOperations };
