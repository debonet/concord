# Concord website

## Purpose

Describe the public landing page at `inconcord.dev`, aimed at people discovering Concord and their coding agents.

## Landing page

* {#s-9e9fmg <m-sgeazi@24d0a91,m-z98f15@04866ac} `site/index.html` is the static landing page for `https://inconcord.dev/`; it is self-contained apart from assets stored under `site/assets/`.
* {#s-9zr7xw <m-sgeazi@24d0a91} The opening headline is “Concord stops AI slop.” and the opening description calls Concord an agentic engineering discipline that eliminates context breakdown by continuously aligning motives, specs, tests, and code.
* {#s-r2252i <m-tqln63@8064061,m-n46c3e@145f9b1,m-ll1493@52a8659,m-54bx84@fc19c40,m-njo9lr@6444bd4,m-5bhiig@ace961a,m-vegl2k@7bf2b2d,m-hy2i0z@a78b521} The hero headline is a two-column composition: the left two-thirds left-aligns the three lines “concord,” “stops,” and “AI slop.”; the right third shows “AI” over lowercase “slop” in white inside an opaque red circle crossed by an opaque red backslash. The circle matches the three-line headline's height and its 10-unit stroke sits in front of the text. The backslash is layered above the text, uses butt ends, and terminates at the midpoint of the ring's annulus. The lettering is 20% larger than its previous size and remains raised relative to the circle's center.
* {#s-wnqo2u <m-7gflqu@b6aa1f5} The Concord model section heading reads “From human intent to tested code, every step stays connected.”
* {#s-5jn7va <m-sgeazi@24d0a91,m-yq9ikx@e1b884b} The “Tell your coding agent:” prompt presents three numbered steps: install Concord with `npm install -g @debonet/concord`, run `concord init` from the project root, and follow a link to Concord's `AGENTS.md` instructions.
* {#s-jncvuz <m-sgeazi@24d0a91} The links following the installation prompt are GitHub, Documentation, and npm.
* {#s-cwpa40 <m-sgeazi@24d0a91} After the prompt and links, the landing page presents the illustrated Preservation, Verification, Comprehensiveness, and Consistency pillars; the “Built for big projects” section; the section about bringing Concord to an existing project; the Concord model with its relationship graph and artifact table; and Learn more, in that order.
* {#s-ktgp7c <m-sgeazi@24d0a91} The existing-project section recommends retroactive adoption and describes conversion effort as the cost of paying down technical debt; it does not explain migration procedures.
* {#s-05czz9 <m-sgeazi@24d0a91} The landing page omits machine-oriented workflows, command tables, and migration mechanics; those remain in the repository documentation.
* {#s-kscpcg <m-sgeazi@24d0a91,m-z98f15@04866ac} `site/CNAME` names `inconcord.dev` as the site's custom domain.
* {#s-ld8r6k <m-z98f15@04866ac} The website deployment publishes only the static contents of `site/` as a site artifact, excluding Concord `.concord` metadata sidecars; it does not build, install, or deploy the npm package.
* {#s-4h3884 <m-z98f15@04866ac} The website is excluded from the npm package's explicit file allowlist, and a packaging test verifies that the package tarball contains no website files.
