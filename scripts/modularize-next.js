"use strict";

const { fsScopeKey, faScope } = require( "./modularization-state-common.js" );
const { faCandidateForOutput } = require( "./modularize-output.js" );

// @implements s-odupqk
// @implements s-5dvpqv
// @implements s-7kswmf
// @implements s-sz5ark
// @implements s-89wbi1
// @implements s-mifvnh
// @implements s-ic7fjv
// @implements s-td03xk
// @implements s-c3utlq
// @implements s-vo6jpg
// @implements s-4wtp34
// @implements s-am67mn
// @implements s-35vd1v
// @implements s-phvg1s
// @implements s-51y3b0
// @implements s-e9tqv6
// #im-a32b0e1f
// @tested-by #it-0e1f1q
// @tested-by #ut-8exyir
// @tested-by #it-726x5z
// @tested-by #ut-5n7q2a
const fzNext = ({ aOptions, aState, fWrite, fWriteErr }) => {
  if( ![ "next", "view" ].includes( aOptions.sMode )){ return null; }
  const aCandidate = aOptions.sMode === "view"
    ? aState.vaOpen.find(( aRec ) => aRec.id === aOptions.sId ) || null
    : aState.vaOpen[ 0 ] || null;
  if( aOptions.sMode === "view" && aCandidate === null ){
    fWriteErr( `modularize: no open current recommendation ${aOptions.sId}\n` );
    return 2;
  }
  const aPrior = aCandidate && aState.maRecord.get( aCandidate.id );
  const sScope = aCandidate === null ? null
    : fsScopeKey( aCandidate.scope || faScope( aCandidate ));
  const aPreviousDeferral = aPrior?.disposition === "defer-and-ask-later"
    && aPrior.evidence_fingerprint === aCandidate.evidence_fingerprint
    && aPrior.head !== aState.sHead
    ? {
      disposition: aPrior.disposition,
      note: aPrior.note,
      deferred_at_head: aPrior.head,
      current_head: aState.sHead
    }
    : null;
  const aPreviousIntent = aCandidate === null ? null
    : aState.vaSupersededIntent.find(( aIntent ) => (
      fsScopeKey( aIntent.scope ) === sScope
    )) || null;
  const sKindReview = aCandidate?.kind === "code-split"
    ? "Identify extraction boundaries and the responsibilities of each code group."
    : aCandidate?.kind === "specification-file-split"
      ? "Split the named specification file into one file per listed module group. Preserve each statement's exact text, id, roots, and heading ancestry; move each complete statement as a unit, then verify every resulting file maps to one module."
      : aCandidate?.kind === "test-file-split"
      ? "Split module-assigned unit tests into files for their single module, and preserve integration tests together as a separate unassigned group; integration tests may span modules and are not divided. Preserve every test-unit identity, body, behavior, and proof link. A unit test that proves statements assigned to multiple modules cannot be divided automatically; explain the cross-module proof and ask the human to decide how to restructure it before changing it."
    : aCandidate?.kind === "specification-split"
      ? "The candidate statement is the only detected connector between the reported implementation-group partitions. Explain it as a concrete conditional proposal: if this statement combines obligations X and Y, replace it with separate statements for X and Y, and name which code files in the reported partitions would implement each. Read the source statement and inspect the code before drafting the replacement wording; Concord cannot infer the semantic split. Verify dependency edges and search for dynamic, indirect, generated, or runtime paths the static scan cannot see. Keep a necessary integration obligation if both partitions must satisfy it. Never rewrite the existing statement: replace it with new statements. Explain how cross-partition test-unit overlap and unexamined dependency evidence affect your conclusion."
      : "Compare the responsibilities and dependencies represented by each group.";
  const sInstructions = aCandidate
    ? [
      aOptions.sMode === "view"
        ? "This is a read-only view. It leaves this recommendation and every other open recommendation in the queue unchanged."
        : "",
      `Review this ${aCandidate.kind} recommendation. Read the linked specification statements, their motive roots, the cited implementation regions, and the cited test units. ${sKindReview}`,
      "Compare shared responsibilities, dependencies, behavior and counterevidence. Do not treat scores, cohesion evidence or matching links as proof that the recommendation is correct.",
      "Explain to the human in plain language the exact change being considered, why Concord flagged it, the evidence for and against it, and what static analysis cannot establish. Present acted-upon, will-not-act-upon and defer-and-ask-later, and wait for the human's decision.",
      "Record the human's final decision and rationale verbatim as a new motive in a configured intent directory, run `concord remap`, then record the analysis and motive id with `concord modularize --mark <id> <disposition> --note <analysis> --intent <m-id>`. After recording, run `concord modularize --next` for the next open recommendation.",
      aPreviousDeferral
        ? `This recommendation was deferred for one commit and has reopened. Its previous note is ${JSON.stringify( aPreviousDeferral.note )}; ask the human whether to act, keep the boundary, or defer again.`
        : "",
      aPreviousIntent
        ? `The prior boundary motive ${aPreviousIntent.intent_id} was superseded. Its text was ${JSON.stringify( aPreviousIntent.motive_text )}. The replacement motive chain is ${aPreviousIntent.superseded_by.map(( aMotive ) => `${aMotive.id}: ${aMotive.text}`).join( "; " )}. Explain why the previous ruling no longer suppresses this review.`
        : ""
    ].filter( Boolean ).join( " " )
    : "There are no open modularization recommendations.";
  fWrite( JSON.stringify({
    instructions: sInstructions,
    remaining_count: aState.vaOpen.length,
    ...( aOptions.sMode === "view" ? { view_only: true } : {}),
    candidate: faCandidateForOutput( aCandidate ),
    previous_deferral: aPreviousDeferral,
    previous_intent: aPreviousIntent
  }, null, 2 ) + "\n" );
  return 0;
};

module.exports = { fzNext };
