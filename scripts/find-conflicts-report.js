"use strict";

const { fsConflictId } = require( "./find-conflicts-scoring.js" );

// @implements s-bdvkyx
// @implements s-nc4c5e
// #im-5e662762
// @tested-by #it-1pueon
// @tested-by #ut-hf3oke
const sReviewInstructions = "Use `review_dispatch` as a coordinator loop: while `concord find-conflicts --count` is greater than zero, launch as many conflict-reviewer agents in parallel as the harness allows, then wait for their results, record verdicts with --mark, and repeat. Each reviewer must get its candidate by running `concord find-conflicts --nextreview` as its first review action. Unanswered candidates become available again after the --since cooldown. The score ranks shared wording and does not establish a contradiction.";
const sNextReviewInstructions = "This candidate was handed out to you. Review only this candidate in the current project context and return one verdict to the coordinator: `incorrect` when both claims can be true, `confirmed_conflict` when the claims cannot both be true, or `inconclusive` when evidence is insufficient or the candidate is stale. Do not mark it or edit project files. Do not request another candidate. If you do not return, the candidate becomes available again after the --since cooldown.";
// @implements s-8utq9p
// #im-f535f863
// @tested-by #it-1pueon
// @tested-by #ut-052ig6
const sNextOpenInstructions = "The candidate in this response is assigned to the `conflict-reviewer`. Launch that agent in a fresh context and branch with this candidate included in its assignment; it must review this candidate directly and must not run `--nextreview`. If it confirms a conflict, start the architect/fixer process to correct the owning specifications and mark it resolved only after the correction is integrated. If review establishes that there is no conflict, mark it incorrect. If it remains unresolved, mark it open again to record that review, raise it with the human operator, and then run the response's `next_command` to review the next open conflict.";
// @implements s-6zq3hc
// @implements s-6yh3bx
// @implements s-avykac
// @implements s-v7ca4r
// @implements s-1oc3uc
// @implements s-hr7p9x
// @implements s-y6b91m
// @implements s-adm6xl
// #im-b29f34c6
// @tested-by #it-1pueon
// @tested-by #ut-0elh04
const aReviewDispatch = {
  required: true,
  agent: "conflict-reviewer",
  count_command: "concord find-conflicts --count",
  reviewer_start_command: "concord find-conflicts --nextreview",
  remaining_count_field: "remaining_count",
  since_default: "1h",
  since_option: "--since <duration>",
  instructions: "Concord does not launch agents. The calling model starts with count_command and launches reviewers up to its harness parallel limit. Each conflict-reviewer must run reviewer_start_command at startup to atomically timestamp and receive one unique candidate. Before returning a verdict, the reviewer compares each claim's scope and conditions against the shared implementation or test evidence. The reviewer returns remaining_count and recommends another launch when positive. A stale positive count is safe: an extra reviewer can receive no candidate and report that no more work is available now. Never inspect or edit spec-conflicts.json manually; use Concord commands for reports and status changes.",
  unit_of_work: "One conflict-reviewer agent receives exactly one candidate at startup and reviews it in its own fresh context and branch.",
  parallelism: "Launch as many reviewers concurrently as the harness allows while count_command is greater than zero, then wait for all launched reviewers. Reviewers do not edit project files or the review ledger.",
  loop: [
    "Run concord find-conflicts --count.",
    "While the count is greater than zero, launch up to the harness parallel limit of conflict-reviewer agents concurrently.",
    "Each reviewer runs concord find-conflicts --nextreview at startup, receives one candidate, reviews it and returns its verdict.",
    "Wait for all launched reviewers; record completed verdicts with concord find-conflicts --mark <id> <status>.",
    "Mark a candidate incorrect when both claims can be true, or open when the reviewer confirms an unresolved conflict; then follow next_command.",
    "For failed or inconclusive reviews, leave the candidate unchanged; its timestamp makes it available again after the selected --since duration.",
    "When a reviewer returns a positive remaining_count, launch another reviewer if harness capacity is available. Wait for all active reviewers before finishing; a reviewer that gets no candidate reports that no work is available now."
  ],
  recovery: "A candidate with no returned review becomes available again after the --since duration; the default cooldown is one hour.",
  parallelism_note: "The harness owns agent creation and its concurrency limit; Concord timestamps each handout to prevent duplicate assignments during the cooldown.",
  worker_report: [
    "candidate_id", "verdict", "remaining_count", "reason", "evidence",
    "recommended_next_step"
  ],
  verdict_rules: {
    incorrect: "Both claims can be true.",
    confirmed_conflict: "The claims cannot both be true.",
    inconclusive: "Evidence is insufficient or the candidate is stale."
  },
  coordination: "Workers do not edit project files or update spec-conflicts.json. The coordinator checks that each result still matches its claimed candidate and records verdicts with --mark."
};
const aOpenReviewDispatch = {
  required: true,
  agent: "conflict-reviewer",
  candidate_field: "candidate",
  reviewer_start_command: null,
  instructions: "Pass the returned candidate directly in the conflict-reviewer assignment. The reviewer examines that exact candidate and does not run --nextreview. After recording the verdict, follow next_command for the next open candidate.",
  unit_of_work: "One conflict-reviewer receives the candidate in its assignment and reviews that candidate in its own fresh context and branch.",
  worker_report: [ "candidate_id", "verdict", "reason", "evidence", "recommended_next_step" ],
  coordination: "The coordinator checks that the review result matches the candidate id, records the verdict with concord find-conflicts --mark, then follows next_command."
};

// @implements s-1897lp
// #im-d40d96c5
// @tested-by #ut-kbyh21
const faPublicClaim = ( aClaim ) => ({
  claim_type: aClaim.sType || "s",
  claim_id: aClaim.sId,
  statement_id: aClaim.sId,
  path: aClaim.sPath,
  line: aClaim.nLine,
  text: aClaim.sText
});

// @implements s-vf9dot
// #im-27b73cbb
// @tested-by #ut-70xxq1
const fsPossibleIssue = ( aPair ) => (
  `The claims share implementation or test anchors (${aPair.asAnchor.join( ", " )}) `
  + `and indexed terms (${aPair.asSharedTerms.join( ", " )}). Compare scope and `
  + "conditions to determine whether both claims can be true."
);

// @implements s-p2gsl1
// #im-13320bb0
// @tested-by #ut-o3xn5z
const faPublicAnchors = ( aPair ) => ({
  implementation_files: aPair.asAnchor.filter(( sAnchor ) => sAnchor.startsWith( "code:" ))
    .map(( sAnchor ) => sAnchor.slice( 5 )),
  test_units: aPair.asAnchor.filter(( sAnchor ) => sAnchor.startsWith( "test:" ))
    .map(( sAnchor ) => {
      const sValue = sAnchor.slice( 5 );
      const nLastColon = sValue.lastIndexOf( ":" );
      return { path: sValue.slice( 0, nLastColon ), line: Number( sValue.slice( nLastColon + 1 )) };
    })
});

// @implements s-37a70o
// @tested-by #it-wfc9cg
// @tested-by #ut-4l9pcr
// #im-4ef70ae8
const faRecordFromPair = ( aPair, sStatus = "new" ) => ({
  id: fsConflictId( aPair ),
  status: sStatus,
  score: aPair.nScore,
  first: faPublicClaim( aPair.aFirst ),
  second: faPublicClaim( aPair.aSecond ),
  shared_terms: aPair.asSharedTerms,
  shared_anchors: faPublicAnchors( aPair ),
  possible_issue: fsPossibleIssue( aPair )
});

// @implements s-k28ggu
// @implements s-jizeit
// @implements s-490dus
// @implements s-5holqh
// @implements s-oacf60
// #im-5f3758f9
// @tested-by #it-3lkcz8
// @tested-by #it-mu1aqy
// @tested-by #ut-z0c9fb
// @tested-by #ut-95gt4p
const fsReportHuman = ( vaRecord, nLimit, aSummary = {} ) => {
  const vaReport = vaRecord.slice( 0, nLimit );
  const sHeader = "The following is a list of potential conflicts among specifications, motives, and guidance. Examine each pair in depth, compare its scope, conditions, and required outcomes, and raise any likely conflict with the human operator. Mark a candidate incorrect only after establishing that it is not a conflict.\n"
    + sReviewInstructions + "\n"
    + `Claims considered: ${aSummary.claims_considered || 0}; anchored: ${aSummary.claims_anchored || 0}; candidates: ${aSummary.candidate_pairs || 0}; reported: ${Math.min( vaRecord.length, nLimit )}.\n`;
  if( vaReport.length === 0 ){
    return sHeader + "No new or open conflict candidates found.\n";
  }
  return sHeader + vaReport.map(( aRecord, n ) => [
    `Candidate ${n + 1}: ${aRecord.id} [${aRecord.status}] `
      + `(score ${aRecord.score.toFixed( 3 )})`,
    `  Shared terms: ${aRecord.shared_terms.join( ", " )}`,
    `  Shared implementation files: ${( aRecord.shared_anchors?.implementation_files || [] ).join( ", " )}`,
    `  Shared test units: ${( aRecord.shared_anchors?.test_units || [] ).map(( aUnit ) => `${aUnit.path}:${aUnit.line}` ).join( ", " )}`,
    `  Possible issue: ${aRecord.possible_issue}`,
    `  ${aRecord.first.path}:${aRecord.first.line} `
      + `[${aRecord.first.statement_id}] ${aRecord.first.text}`,
    `  ${aRecord.second.path}:${aRecord.second.line} `
      + `[${aRecord.second.statement_id}] ${aRecord.second.text}`
  ].join( "\n" )).join( "\n\n" ) + "\n";
};

// @implements s-j5m8r0
// #im-84545ac3
// @tested-by #ut-p7qt41
const fsReportCount = ( nAvailable ) => String( nAvailable ) + "\n";

// Select the candidate in the workflow; this function owns only the response protocol.
const fsNextJson = ( aCandidate, sStatus ) => JSON.stringify({
  instructions: aCandidate
    ? sStatus === "new" ? sNextReviewInstructions : sNextOpenInstructions
    : sStatus === "new"
      ? "No unreviewed candidates remain in the stored review set. Run `concord find-conflicts` to refresh it after the project changes."
      : "No confirmed unresolved conflicts remain in the stored review set.",
  review_dispatch: aCandidate
    ? sStatus === "new" ? aReviewDispatch : aOpenReviewDispatch
    : null,
  next_command: aCandidate
    ? `concord find-conflicts --${sStatus === "new" ? "nextreview" : "nextopen"}`
    : null,
  candidate: aCandidate
}, null, 2 ) + "\n";

const fsClaimResponse = ( aResult ) => JSON.stringify({
  instructions: aResult.aCandidate
    ? sNextReviewInstructions + ( aResult.nRemaining > 0
      ? " There are likely additional conflicts to review; launch another conflict-reviewer if capacity is available."
      : " There are no additional candidates eligible right now." )
    : "There are no additional conflicts to review at this time. This reviewer has no candidate assigned.",
  verdict: aResult.aCandidate ? null : "not_assigned",
  review_dispatch: aResult.aCandidate ? aReviewDispatch : null,
  next_command: null,
  remaining_count: aResult.nRemaining,
  handed_out_at: aResult.sHandedOutAt,
  candidate: aResult.aCandidate
}, null, 2 ) + "\n";

module.exports = {
  sReviewInstructions, sNextReviewInstructions, sNextOpenInstructions,
  aReviewDispatch, aOpenReviewDispatch, faPublicClaim, fsPossibleIssue,
  faPublicAnchors, faRecordFromPair, fsReportHuman, fsReportCount,
  fsNextJson, fsClaimResponse
};
