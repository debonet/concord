# Validation policy

Statement ids: complete

## Purpose

Select the indexed findings that prevent a Concord project from passing its gate.

## API

* {#s-33yzpe <m-x6ducn} `faValidationPolicy(policyDependencies)` returns `fvaGateForList`, `fvsLineGate`, and `fvsLineStrictGate` policy operations.
* {#s-omuiw4 <m-x6ducn} Gate operations receive reportable findings and the configured policy, and return the refusal entries and gate result without rendering the full diagnostics report or mutating project files.
* {#s-rrsxdk <m-x6ducn} `validate` is the only command that applies gate policy to the complete project and determines whether the project passes validation.
* {#s-k42t8e <m-x6ducn} The gate-policy interface is provided by `scripts/validation-policy.js` and exports the factory and operations defined above.

## Dependencies

* `specs/relationship-analysis.md` defines the findings evaluated by the policy.
* `specs/command-architecture.md` defines validation command ownership and policy flags.
