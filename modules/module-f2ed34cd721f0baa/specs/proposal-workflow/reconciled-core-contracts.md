# Reconciled core contracts

Statement ids: complete

{#s-0b19fe <m-go6er4} The `concord propose-modules --prompt` output includes this text verbatim: Define a module: “A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.”
* {#s-208f17 <m-z2mod1} After proposal remediation is applied, the calling agent runs `concord validate-modules` to check the materialized module map.
* 
* {#s-346df6 <m-h3lqp9} The `concord propose-modules --prompt` output includes this text verbatim: Choose module size: “The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.”
* 
* {#s-37102a <m-sqqer8} The `concord propose-modules --prompt` output includes this text verbatim: Minimize change impact: “The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.”
* {#s-40e981 <m-1eac59} Module validation is a separate command, `concord validate-modules`, and proposal handling never invokes it.

## Prompt and scope

* 
{#s-470c96 <m-z2mod1} Proposal file lists are derived from indexed artifact identities and paths; a proposal that names a different path reports both paths as a proposal-input problem.
* 
* {#s-61bba2 <m-z2mod1} A proposal records each unit test that covers multiple implementation regions as a test-refactoring task or as an integration-test classification when that describes its behavior; it does not reject the proposed partition solely for that current relationship.
* 
* 
* 
* 
* 
* {#s-631ee6 <m-z2mod1} The calling agent presents the proposed modules, reasons, unresolved dependencies, cycle plans, and remediation work to the human and waits for the human's choice before editing project files.

## Decisions, application, and recursion

* 
* 
* {#s-704296 <m-1eac59} After module validation passes, the calling agent asks the human whether to propose a recursive refinement of any remaining large module.
* {#s-743ad6 <m-1eac59,m-z2mod1} A submitted proposal with unresolved refactoring work is stored as a proposal with pending remediation and appears in the proposal review queue; proposal submission does not assert module validity.
* 

## Proposal and module-validation boundaries


## Prompt, report, and tree

* 
* 
* {#s-8c3f22 <m-z2mod1} Concord does not invoke a model, so the calling agent sends the generated prompt and context to its model and submits the model's structured response.
* {#s-978af2 <m-1eac59,m-z2mod1} `concord propose-modules --view <recommendation-id>` shows the full proposal and its remediation evidence without changing proposal state or disposition.
* {#s-9b43e7 <m-1eac59} Proposal review may identify shared identities, shared files, cross-module unit-test relationships, or cycles as work to resolve; these proposal findings do not declare the current module map valid or invalid.
* 
* 
* 
* {#s-b222c7 <m-z2mod1} A recursive proposal preserves modules outside its selected scope and returns a complete project proposal for review.
* {#s-c29903 <m-z2mod1} A test file needing separation between unit tests owned by different modules or integration tests has a remediation task identifying the tests and destination files.
* 
* 
* 
* {#s-c2a1d4 <m-z2mod1} A proposal may retain unresolved or dynamic dependencies as explicit unexamined evidence; proposal output names the source path, available line and specifier, and reason instead of treating the dependency as absent.

## Review, gate, and application

* 
* 
* {#s-ef6a7f <m-1eac59,m-z2mod1} A proposal describes the intended module partition and the changes needed to realize it; it is not a report that the current module map satisfies the module-validity rules.
* 
* {#s-gc0k3u <m-z2mod1} Recursive refinement gives a continuing semantic module its existing id and saved name; each genuinely new module receives a new unique id and name, and each discontinued module id is retired without reuse.

* {#s-gy3324 <m-z2mod1} A module id is a unique stable `module-` identifier persisted when a proposal is accepted; it is not calculated from the module's current specification, implementation, test, or file membership.
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* {#s-kpsul4 <m-z2mod1} A mixed file that needs code or test extraction is not rewritten automatically; Concord returns a split plan naming source regions, destination modules and paths, preserved ids, and the import, test, or specification work a fixer must complete.
* 
* 
* 
* 
* 
* {#s-m7x3a1 <arch} The proposal's `unexamined_dependencies` contains only dependency evidence whose possible project-local module target cannot be determined; dependencies identified as external packages or runtime built-ins are omitted from that field and from project-module dependency edges.
* 
* 
* 
* {#s-p8m4cz <arch,m-z2mod1} Applying an acted-upon proposal with incomplete remediation stores its proposed module map and preserves unresolved tasks in `pending_remediation`; this records the accepted partition without asserting that the modules already pass validation.

## Stable module identity and persistence

* {#s-v96rar <m-z2mod1} Proposal generation for Concord's own source produces a preview and does not apply a project-wide refactor without the existing human review and approval workflow.
* 
