# Model Assisted Modularization

Statement ids: complete

* {#s-3fa0v2 <m-z2mod1} The dated modularization migration tells existing projects to generate and review a proposal, preserve existing stable artifact ids and names, and commit the accepted map and decisions; it does not ask them to edit the module map by hand.

## Dependencies

* `specs/implementation-region-index.md`, `specs/test-identity-analysis.md`, and `specs/relationship-index.md` define the artifact identities and relationships validated by a proposal.
* {#s-8v2n6c <m-z2mod1} Moving code or test files preserves every persistent implementation id and test id.
* {#s-6qboe1 <arch,m-vm1gl8} The global implementation graph includes a dependency edge only when a statically named dependency resolves to a project-local file.

* {#s-5rqkvi <arch,m-vm1gl8} The global implementation graph does not include a dependency edge to a project-local file whose language has no Concord code reader.

* {#s-rtzxif <arch,m-vm1gl8} A statically named dependency whose target is unresolved or outside the project is reported as unexamined evidence, never treated as an absent dependency.

* {#s-mivaqb <arch,m-vm1gl8} A dependency that resolves to a project-local file whose language has no Concord code reader is reported as unexamined evidence, never treated as an absent dependency.

* {#s-zxb5ug <arch,m-itacmk} Module-independence analysis uses only explicitly declared unit-test ids when deciding whether implementation regions share test evidence; integration-test or unclassified legacy overlap does not join modules or invalidate an otherwise independent unit-test boundary.


* {#s-kzu5e6 <m-msemdh} Every implementation-group identity in a module or recommendation record is the persistent `#im-` id stored beside that group's `@implements` directives. Rebuilding a report after a source move or line change updates the group's path and range but preserves its identity.

* {#s-jfjxwk <m-c7c59d} Unit-test identities contribute to module-independence evidence; integration-test identities appear only as integration evidence and do not contribute to module-independence evidence.

