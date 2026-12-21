# Validation policy

Statement ids: complete

## Purpose

Select every required finding that prevents a Concord project from passing its single complete gate.

## API

* {#s-33yzpe <m-x6ducn} `faValidationPolicy(policyDependencies)` returns `fvaGateForList`, `fvsLineGate`, and `fvsLineStrictGate` policy operations.
* {#s-omuiw4 <m-x6ducn} Gate operations receive reportable findings and the configured policy, and return the refusal entries and gate result without rendering the full diagnostics report or mutating project files.
* {#s-rrsxdk <m-x6ducn} `validate` is the only command that applies gate policy to the complete project and determines whether the project passes validation.
* {#s-k42t8e <m-x6ducn} The gate-policy interface is provided by `scripts/validation-policy.js` and exports the factory and operations defined above.
* {#s-6e627b <m-9f4e1c} `concord validate` exits zero and prints `Gate: pass` only when every required structural, integrity, relationship, module, runtime-coverage, and required manual-evidence check passes.
* {#s-b4ace0 <m-9f4e1c} `concord validate` includes all project-wide checker, module, and runtime-coverage findings in its refusal result; no required finding is report-only.
* {#s-b8df05 <m-9f4e1c} `concord validate` does not pass when a required manual check or human review is unverified, stale, failed, or missing its required evidence.
* {#s-047d34 <m-9f4e1c} `concord validate` lists every required human review as passed, failed, stale, unverified, or absent; any required review without current passing evidence blocks the gate.
* {#s-4d7ac2 <m-9f4e1c} Every declared interactive check is required manual evidence; `concord validate` reports its current status and refuses when it is unchecked, stale, failed, or otherwise lacks a current recorded pass.
* {#s-b76ea8 <m-9f4e1c} `concord validate` reports unresolved optional conflict candidates as unverified information without treating lexical candidates as proven conflicts.
* {#s-4b757c <m-9f4e1c} `concord validate` has no option that suppresses a required finding and returns success; every compatibility option that previously bypassed a required check is retired.
* {#s-vm39kd <m-9f4e1c} A passing `concord validate` reports that links and runtime execution do not establish whether test assertions correctly interpret a specification; that semantic question remains unverified unless a required human check records its review.

## Dependencies

* `specs/relationship-analysis.md` defines the findings evaluated by the policy.
* `specs/command-architecture.md` defines validation command ownership and policy flags.
