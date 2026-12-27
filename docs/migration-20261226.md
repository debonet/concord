# Migration 2026-12-26: versioned coverage and global child validation

This migration applies when a project updates to a Concord release that requires schema-versioned persisted cache records.

Coverage measurements written by earlier releases do not declare a schema version. Concord no longer reads them as completed or reusable measurements. Run `concord spec-coverage` once to create a current full measurement before using coverage reports, queries, incremental test runs, or validation. If the command reports that an old measurement is unavailable or incompatible, this full run is the repair.

No source files, artifact IDs, module maps, or project settings need to change. `concord clean` may remove old cache data, but it is not required: the next full measurement replaces the old coverage record. Parsed-source, tag-index, and incremental-run caches carry their own schema versions and freshness fingerprints; Concord rebuilds data whose version or inputs are not current.

## Use the global Concord installation for child validation

Adopting projects use the globally installed npm package and run `concord` from each project root. Parent validation now locates that global package, checks its major version against the parent Concord version, and invokes its `concord validate` command from each required child root. A child no longer needs its own `@debonet/concord` entry in `package.json` or `node_modules`.

If your project currently has Concord only as a local dependency, install the global package before relying on parent validation:

```sh
npm install --global @debonet/concord
concord --version
```

Use a global package with the same major version as the globally installed Concord command used by the parent. Validation does not install packages or contact the registry. Keeping an existing local package entry is harmless and is not required to change it as part of this migration.

Existing pre-commit hooks may still contain the former conditional line that runs `bin/concord` when present. Replace that exact line in `.githooks/pre-commit` with:

```sh
concord validate || exit 1
```

Keep the shebang and executable mode. If the hook has custom commands, preserve them and ensure the Concord gate uses the globally installed command. Then run `concord concord-hook check` and commit the hook update with the rest of the migration.
