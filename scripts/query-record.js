"use strict";

const {
  faQueryRecordVerdictOperations
} = require( "./query-record-verdict.js" );
const {
  faQueryRecordAnswerOperations
} = require( "./query-record-answers.js" );

const faQueryRecordOperations = ( a ) => {
  const aVerdict = faQueryRecordVerdictOperations( a );
  const aAnswers = faQueryRecordAnswerOperations({ ...a, ...aVerdict });
  return { ...aVerdict, ...aAnswers };
};

module.exports = { faQueryRecordOperations };
