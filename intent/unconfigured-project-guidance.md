# Unconfigured project guidance

* {#m-gw0qm6} USER: "Improve Concord’s onboarding guidance when an agent encounters a project that is not configured for Concord.

Use Concord’s specs-before-code process. First inspect the onboarding, command-error, and project-adoption specifications and the shipped agent instructions. Update the owning specifications first, then run `bin/concord remap` and `bin/concord validate`. Implement from those specifications, add tests, update documentation and instructions, run the full test suite, and finish with `bin/concord validate`.

## Problem to solve

An agent was asked to check Concord gates in a project with no `concord.json`. It ran `concord validate --full` and `concord diagnostics`; both exited 2. It reported that Concord was unconfigured, but did not explain the next step or offer to set it up.

The agent had learned about Concord from its instructions, which require explicit human approval before initializing a project. Preserve that approval rule.

## Required behavior

- When `validate`, `diagnostics`, or another project command cannot run because Concord is not initialized, report the missing setup clearly and give the exact next command: `concord init`.
- Explain briefly that initialization creates the project’s Concord settings and baseline integration. Identify any setup conflicts or failures that need attention.
- Keep the command’s existing nonzero exit behavior for an unconfigured project. Do not report an unconfigured project as a passing gate.
- Update portable agent instructions so an agent asked to check gates in an unconfigured project explains the setup state and asks whether the user wants Concord initialized. It must not run `concord init` until the user approves.
- If the user approves, direct the agent to run `concord init` from the project root, review its changes and reported issues, then rerun the requested checks.
- Make the guidance distinguish “Concord is installed” from “this project is initialized.” Finding a global `concord` executable does not mean the project is configured.
- Keep the guidance concise and useful when the user only asked for a status check.

## Tests and documentation

Add regression tests for missing project configuration, clear setup guidance, preserved exit status, and no implicit initialization. Update the relevant specifications and shipped instructions so agents give the same next-step guidance.

Do not initialize or modify another project as part of this work. Do not commit or publish unless separately requested."
