> {#m-91vrad} USER: "This seems wrong:
>
> Concord 2.1.4 requires a spec split to accept the first module map, then requires an accepted map to validate that split.
>
> Why does it require a spec-split? And what if we don't have one?
>
> More from that agent:
>
> I don’t need any more decisions from you. I need a Concord fix. Version 2.1.4 looks up the receiving module in the saved map, which doesn’t exist during first-time setup.
>
> The fix for the Concord agent is to validate first-map spec splits against the roots derived from the proposal. Once that works, I can apply the saved proposal and register the theme pack. Reproduced error"
