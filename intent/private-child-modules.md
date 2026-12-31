> {#m-21003a} USER: Allow a module to contain private child modules, for example:
>
>     modules/moduleA/
>       modules/moduleB/
>
> A nested module is private to its containing module: the parent may depend on the child, but unrelated modules may not. File ownership remains exclusive: the parent does not own files beneath a child module root. Proposal, apply, validation, and the tree must preserve and show this hierarchy. Reject cycles, invalid nesting, and references that violate private visibility.
>
> Keep durable module IDs and accepted roots stable. Add tests and documentation. Commit, push, and deploy using Concord’s established release process.
