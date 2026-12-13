# Immutable specification statements and stable links

* {#m-4c6636} USER: “Remove content hashes from Concord’s links to specification statements.

Specifications are immutable: when an obligation changes, delete the old statement and create a replacement with a new #s- ID. Links should therefore refer to the stable statement ID alone. If a statement is deleted, Concord must report links to its old ID as dangling and direct the agent to retarget them to the replacement statement.

Update the specifications first. Define backward compatibility for existing links that include hashes: continue accepting them during a dated migration period, then remove hash parsing and hash-based stale-link diagnostics. Update remap, validation, queries, diagnostics, coverage, the tree, context generation, migrations, tests, and documentation as needed. Do not change existing statement, implementation, or test identities merely to remove link hashes. Run the full test suite and Concord validation.”
* {#m-100ceb} USER: “The important thing is that the concrod rules MUST CLEARLY SPECIFY THAT SPECS ARE IMMUTABLE. If you want to alter them, delete and recreate another.”
* {#m-e43adf} USER: “That also means that we don't need to use a temporary id and then remap them. Just make up a unique hash and use it.”
* {#m-8z7q2p} USER: “We should no longer need the hashes. It's safe to ignore them, or better have the migration step just strip them out.

If we are concerned about agents \"cheating\" and changing specs, despite being told they're immutable, we can compute all the hashes and STORE THEM. Then, perioducally, or better, when we detect spec files have changed, verify that all the hashes remain the same, and add any new hashes we find.”
