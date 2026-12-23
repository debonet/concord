# Module proposals

Statement ids: complete

* {#s-a7d2e5 <m-8q3k2v} A proposal that requires artifact relocation represents every relocation as a file-split `artifact_group` with a concrete destination path, so proposal application can execute all indicated moves in one batch without guessing destinations.
* {#s-b3f0m9 <m-8q3k2v} Proposal application does not partially move artifacts or update the accepted module map when any planned tag, span, source, destination, or sidecar makes the `concord move` batch invalid; it reports the blocking item and leaves the batch unapplied for correction and retry.
* {#s-c1f4p9 <m-8q3k2v} The worklist exposes an explicit stage-recording command that accepts only the current stage, records the agent's verification note, and advances from Concord validation to behavior validation or from behavior validation to module completion.
* {#s-d9w3e6 <m-8q3k2v} Module validation remains separate from proposal acceptance: proposal application runs the move batch and materializes the accepted ownership map, while `concord validate` and `concord validate-modules` remain explicit verification commands in the fixer workflow.
* {#s-h2m6r8 <m-8q3k2v} The Concord-validation stage requires the fixer to run `concord validate`, resolve its relevant findings, and record that the gate passes before the worklist advances the module to behavior validation.
* {#s-j3k9c4 <m-8q3k2v} After the proposal-wide move batch and accepted module-map application, the module worklist handles each selected module in ordered validation stages: Concord validation first, then implementation behavior validation.
* {#s-n5c1w7 <m-8q3k2v} The behavior-validation stage requires the fixer to compare the module's implementation and unit tests against its owned specifications, add or strengthen behavioral tests where evidence is insufficient, run the full declared test suite, and run `concord validate-modules` before recording completion.
* {#s-p2m7d4 <m-8q3k2v} A pre-existing in-progress worklist module without a saved validation stage resumes at the Concord-validation stage; an existing completed module remains completed and its recorded history is preserved.
* {#s-q6n7w2 <m-8q3k2v} Before applying an accepted proposal's module map, Concord derives one batch of tag moves from every proposal file-split `artifact_group` whose target path differs from the artifact's current indexed path, and applies that complete batch through the `concord move` operation.
* {#s-k3f9x2 <arch} An artifact group whose `application` is `manual` is excluded from the automatic proposal move batch and remains fixer work; its tags are not moved by `concord propose-modules --apply`.
* {#s-r8v2k6 <m-8q3k2v} The durable module worklist records the current validation stage and its completion evidence; `--next` resumes the first unfinished stage, and `--complete` refuses a module whose required stages have not been recorded in order.
* {#s-t6b9c3 <m-8q3k2v} The stage command syntax is `concord propose-modules --stage <proposal-id> <module-id> <concord|behavior> --note <evidence>`; it records only the module's current stage and rejects out-of-order or non-current stage claims.
* {#s-u4k8n2 <arch,m-z2mod1} Proposal validation accepts `reviewed_external_dependencies` only when every entry matches exact current unexamined dependency evidence and includes a non-empty rationale; an omitted field means no dependencies have been reviewed.
* {#s-v4h8c1 <m-8q3k2v} The proposal move batch includes every artifact identity listed for relocation, including specification, implementation, and test identities; it groups tags by their declared destination and does not move artifacts whose declared destination is already their current file.

{#s-bazdbr <m-cef4cf} When `concord propose-modules --next` has no current valid model proposals, it reports a null candidate, a remaining count of zero, and that there are no current model proposals.
