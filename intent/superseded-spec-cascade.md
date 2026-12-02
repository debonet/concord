> {#m-skitwz} USER: "Ah. So this is wrong:
>
> For a spec derived from “Make it blue,” nothing happens automatically: it remains an active requirement and can still appear in conflict findings. Concord currently has no “this spec is superseded/retired” relationship. Someone must decide whether to rewrite that spec for the new intent or remove it and update its links. The motive history remains, but there isn’t yet a dedicated way to preserve an obsolete spec as historical context. That’s a gap in the model.
>
> We need a policy for how this should be handled. My view is this: we need to keep old motives because the human input is precious. But the specs are derived, and those can be removed, just like other tags are removed as the code/tests change.
>
> So specs that derive from superseded motives should be removed.
> Code and tests that derive from removed specs also be should either be removed or rewritten.
>
> So there's a cascading requirement here. And one which Concord can and should enforce.
>
> Key to making this work is SPECS ARE NEVER REWRITTEN. They are replaced with new specs. Code/tests can be rewritten and then pointed at the replacement spec. But this allows us to simply say, code/tests that points to specs that no longer exist are a failure and need to be addressed."
