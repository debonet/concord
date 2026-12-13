# Optional agent skill

Statement ids: complete

## Purpose

Provide a small, optional skill entry point for agents that support project-local skills, while keeping `AGENTS.md` the complete portable baseline.

## Package and activation

* {#s-wt0i3l <m-n82jl5@2a3ddc3} The canonical skill's Concord directives are kept in skills/concord/SKILL.md.concord, not embedded in SKILL.md.
* {#s-la30r5 <m-76y082@830abff} The skill description limits its use to a project whose root `AGENTS.md` says that the project uses Concord.

## Skill contents

* {#s-lqs85s <m-76y082@830abff} The skill directs the agent to the project's root `AGENTS.md` and from there to the installed Concord `AGENTS.md`, relevant specifications, roles, and commands.
* {#s-8sc4e5 <m-76y082@830abff} The skill identifies `concord diagnostics` for the project report, `concord query` for targeted lookups, `concord validate` for validation and the commit gate, and `concord migrate` for migrations.
* {#s-hrjjx9 <m-76y082@830abff} The skill does not restate the workflows or rules defined in `AGENTS.md`, specifications, or roles and does not override them.
* {#s-u066m4 <m-76y082@830abff} Projects whose agents do not support skills continue to use `AGENTS.md` without requiring another setup step.
* {#s-0kz9pp <m-b4h874@e33f978} Agent instructions for normal Concord use omit the deprecated `spec-map` compatibility command.
