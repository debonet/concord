"use strict";

// @implements s-t2f62k
// #im-f88a0380
// @tested-by #ut-68kp0w
const asVerdictForFlag = {
  "--pass": "pass", "--fail": "fail", "--unable": "unable", "--reopen": "reopen"
};

// @implements s-24s1qb
// #im-250ae6c2
// @tested-by #ut-29ysp4
const asFlagNote = new Set([ "--pass", "--fail", "--unable" ]);

// @implements s-n2gmnc
// #im-d0b9f1de
// @tested-by #ut-6vc7d4
const asVerdictReset = new Set([ "reset", "reopen", "unable" ]);

module.exports = { asVerdictForFlag, asFlagNote, asVerdictReset };
