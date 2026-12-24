# Concord onboarding and agent skill

Statement ids: complete

## Purpose

Provide a small, optional skill entry point for agents that support project-local skills, while keeping `AGENTS.md` the complete portable baseline.

## Package and activation

* {#s-wt0i3l <m-n82jl5} The canonical skill's Concord directives are kept in skills/concord/SKILL.md.concord, not embedded in SKILL.md.
* {#s-la30r5 <m-76y082} The skill description limits its use to a project whose root `AGENTS.md` says that the project uses Concord.

## Skill contents

* {#s-lqs85s <m-76y082} The skill directs the agent to the project's root `AGENTS.md` and from there to the installed Concord `AGENTS.md`, relevant specifications, roles, and commands.
* {#s-8sc4e5 <m-76y082} The skill identifies `concord diagnostics` for the project report, `concord query` for targeted lookups, `concord validate` for validation and the commit gate, and `concord migrate` for migrations.
* {#s-hrjjx9 <m-76y082} The skill does not restate the workflows or rules defined in `AGENTS.md`, specifications, or roles and does not override them.
* {#s-u066m4 <m-76y082} Projects whose agents do not support skills continue to use `AGENTS.md` without requiring another setup step.
* {#s-3365ee <m-x6ducn} The skill lists the canonical Concord commands for their current roles and contains no retired command invocation.

## Project initialization

{#s-00de8c <arch} When a packaged default-guidance file conflicts with existing content, `concord init` does not invoke hook installation.
* {#s-1a27ed <arch} A packaged default-guidance file conflict prevents `concord init` from installing the commit hook.
* {#s-5hdp8m <m-d89af7} When `concord init` adds `intent` to an existing project's configured intent-directory array, it creates the project's `intent/` directory when that path does not exist, before running remap.
* {#s-6r8ua1 <m-31dbd9} Before installing the commit hook, `concord init` establishes the integrity baseline for the project's active specification statements using the normal `concord remap` behavior; existing integrity records are preserved and remap's refusal to replace a recorded hash still applies.
* {#s-78a219 <arch} A packaged default-guidance file conflict makes `concord init` return nonzero.
* {#s-ab7cb4 <arch} When a packaged default-guidance file conflicts with existing content, `concord init` does not create or modify `concord.json`.
* {#s-ael0sz <m-31dbd9} After writing valid project settings and build commands, `concord init` invokes `concord concord-hook install`.
* {#s-agm5l1 <m-f9xsif,m-31dbd9} `concord init` exits 1 when the validation gate or hook installation needs attention.
* {#s-c5mcfp <m-f9xsif,m-31dbd9} `concord init` exits 0 when setup and hook installation succeed.
{#s-d4se09 <m-f9xsif,m-31dbd9} `concord init` exits 2 when the working directory is not an adopting project's root directory.
* {#s-esozkg <arch,m-u4pusr} `concord init` initializes the project rooted at its working directory.
* {#s-gss39b <m-f9xsif,m-31dbd9} `concord init` reports each change it makes and any remaining setup work.
* {#s-j1atba <m-f9xsif,m-31dbd9} `concord init` exits 1 when a conflict prevents a safe write.

* {#s-oezcv3 <m-f9xsif,m-31dbd9} `concord init` exits 2 when it receives arguments.
* {#s-q4m1x7 <s-6r8ua1} When no active specification statements exist, initialization establishes an empty integrity baseline so the validation gate can run.
* {#s-s3xpz5 <m-31dbd9} **Build commands.** `concord init` adds `validate` and `spec-coverage` commands to `package.json` when it is the project's build file, or adds equivalent targets to a new `Makefile` when no supported build file exists. It preserves unrelated fields and commands, and never replaces an existing command that does not already invoke the matching Concord utility; it reports that conflict and exits 1.
* {#s-ualukl <arch,m-f9xsif,m-31dbd9} **Project initialization.** `concord init` accepts no arguments and runs from a project root directory.
* {#s-uimvpd <arch} When `concord init` finds Bash test scripts and Bash source files and the project has no coverage declaration, it adds a Bash coverage declaration.
* {#s-vd8n2c <s-6r8ua1} If remap cannot establish the integrity baseline, `concord init` reports the remap failure, exits 1, and does not attempt hook installation.

* {#s-3kekog <arch} When deciding whether an existing build command invokes Concord, `concord init` counts only a command that shell execution can run; text in a shell comment, quoted string or here-document does not count.


