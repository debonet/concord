---
name: concord
description: Use when the current project adopts Concord, as indicated by the Concord adoption line in its root AGENTS.md, and you need to find the right Concord instructions, specification, role, or command.
---

# Concord project orientation

Start with the project's root `AGENTS.md` and follow its Concord adoption line to the installed Concord `AGENTS.md`. Read only the relevant specifications and roles it points to; those files define the workflow.

Choose the command by task:

- `concord diagnostics` for the project-wide report.
- `concord query` for targeted lookups.
- `concord validate` for the project gate.
- `concord migrate` for migrations.

Treat `AGENTS.md`, specifications, and roles as the sources of truth. This skill only routes you to them; it does not replace or duplicate their rules. Projects whose agents do not support skills continue to use `AGENTS.md` directly.
