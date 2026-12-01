> {#m-yj1h1y} USER: "1. Move the queries into a concord subcommand called `query`. It should include `--guidance` functionality
>
> 2. Put `--split-parts` into a `migrate` subcommand into which you should consolidate all migration functionality including the `*-refine` functionality. Perhaps `--worklist` functionality belongs in there?
>
> 3. I don't understand what these do:
> - `--interactive` lists the hand checks, their “Do” and “Look for” instructions, and their status: unchecked, passed, stale, or failed.
> - `--pass <id>`, `--fail <id>`, `--unable <id>`, and `--reopen <id>` record a verdict for a hand check. An optional `--note <text>` records context. A pass becomes stale if the check or the code it covers changes."

> {#m-39ylta} USER: "so we can remove spec-conflicts"
