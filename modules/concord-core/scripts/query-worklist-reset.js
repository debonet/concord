"use strict";

const faQueryWorklistResetOperations = ( a ) => {
  const { asVerdictReset } = a;

  // @implements s-yu6zet
  // #im-be4a5b7d
  // @tested-by #it-pusi5e
  // @tested-by #ut-wpuvp4
  const fnRecordResetLast = ( vaRecord ) => vaRecord.findLastIndex((
    aRecord
  ) => asVerdictReset.has( aRecord.sVerdict ));

  // @implements s-yu6zet
  // #im-cc74eabb
  // @tested-by #ut-zusirh
  const fsDateReset = ( aCheck ) => {
    const nReset = fnRecordResetLast( aCheck.vaRecord );
    return nReset < 0 ? "" : String( aCheck.vaRecord[ nReset ].sDate );
  };

  return { fnRecordResetLast, fsDateReset };
};

module.exports = { faQueryWorklistResetOperations };
