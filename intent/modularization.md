# Static modularization analysis and recommendation review

* {#m-gn0n1u} Make this a rule: modularization means that for specs, code, and tests, files contain tags/content from just one module. A module can have many files, but a file can only contain tags from a single module. Concord modularize needs to flag a spec file whose statements land in multiple modules, then those statements need to be split across spec files.
* {#m-31iywi} so if we had a `concord modularize` function, it could propose a bunch of code tags and maybe spec tags that could be teased apart
* {#m-itmyni} I want to do it without resorting to the git history. Just static analysis.
* {#m-koxhf0} We should make a gate that requires that all modularization recommendations either be:
  1) read and acted-upon
  2) read and marked as will-not-act-upon
  3) read and marked as defer-and-ask-later (allows this commit, but next time ask again). For this we'll likely want to do some caching.
* {#m-0dl3oy} concord modularize should produce a set of instructions that are human intelligible but intended for a calling agent, directing it on specific follow up work it should do to analyze the correctness of what it identified, and produce a human readable explanation for the user. Also, the net result should be captured back in a concord intent, and so subsequent reviews should key off that intent to know to, for example, not make a recommended split
* {#m-vm1gl8} USER: “Right. So you have a connected-components type of problem to solve. How do you determine if a shared spec is a real bridge between code or a false connection that should be cut? right. Do it.” The approved work is to have `concord modularize` report candidate implementation partitions, detected code dependencies and test-unit overlap, and direct its calling agent to assess whether the shared specification is an integration obligation, separable module obligations, or both.
* {#m-jws59z} USER:
  This seems like a fundamental flaw in your algorithm:

  > Several shared-spec findings revisit the same code areas under different statements,

  That seems to belie the "weak bridge" discussion had above. Here's an example:

  each line represents an @implements group

  A,B
  A,B,C
  B,C
  A,C,D
  D,E,F
  E,F,G
  E,G
  F,G

  Where is the weak bridge that would divide this? What algorithm are you using?

  yes, that is what I asked for. Please implement it.

  yes, that is what I asked for. Please implement it. The requested change is to find articulation specifications in the global graph of implementation groups and their implemented specs, rather than emit independent findings for every shared spec.
* {#m-6ol2h3} USER: “For a spec-split I would expect to see something like: if you split this spec: ‘do X and Y’ into ‘do X’ and ‘do Y’ then these files A,B would become independent from C,D and E”
* {#m-xyszev} USER: “The global pair-separation score is the wrong measure: it penalizes cleaving a small cohesive module from a large system. Look for articulation specs that separate internally well-connected cliques, then recursively examine the resulting pieces. In a chain, cuts don’t reveal cohesive modules; in the abc / ac / bcd / de / e example, d separates the strongly connected a,b,c cluster from the d,e side. I’d explore biconnected components and articulation points rather than thresholding the old score.”
* {#m-41vl9k} We need a way to `modularize --view #` to look at a specific recommendation without clearing the preceeding ones
* {#m-itacmk} USER: “But for a ‘module’ to be useful, it needs to be separable, and that means separately implemented and separately tested. Yes that would make sense. Rename tests either integration tests or unit tests. Unit tests must test one implementaiton and be part of one module. Integration tests can span modules.”
* {#m-bwzohh} The human delegated the disposition and implementation of Concord's 40 currently open modularization recommendations to the agent, accepting its reviewed recommendations: act on 22 focused splits, keep 17 current boundaries, and defer the Bash coverage-helper question. The human said verbatim: “Follow all your recommendations. The goal is for me to be a high level manager, not an engineering lead. You make the design descisions subject to the constraints and guidance I've/we've laid out with the Concord framework. If at the end there is something that does not match what I think the design should be, we need to go back and update the framework, so that you, when following that framework, arrive at the desired result.”
* {#m-ah5jen <arch} Keep `site/index.html` as one static landing-page artifact. Its independently tested sections are short parts of one 340-line document, and splitting them would add a fragment assembly mechanism without reducing the deployment or validation boundary.
* {#m-tjf4td <arch} Defer splitting `scripts/spec-map.js` until the next commit. The 9,130-line file has 79 independently linked implementation groups across 495 specifications and 404 unit tests; disjoint Concord links alone do not establish safe extraction boundaries, so the next review should first map actual function dependencies and shared state.
* {#m-yi2681} REMEMEBR: do not stop unless you are blocked by me. If there are Concord gate failures, FIX THEM with max parallization before returning.
