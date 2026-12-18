"use strict";

const {
  fsPlace, fsTargetsAssigned, faEditForEntry
} = require( "./observation-assignment-entry.js" );
const { fsTextEdited } = require( "./observation-assignment-text.js" );
const { faAssignObservations } = require( "./observation-assignment-run.js" );

module.exports = {
  faAssignObservations, faEditForEntry, fsTextEdited, fsTargetsAssigned,
  fsPlace
};
