# Optional agent skill package

Statement ids: complete

## Package and activation

* {#s-veo7z2 <m-76y082} Concord initialization neither installs nor requires the optional skill.


* {#s-1c92e8 <arch} If a packaged default-guidance file's destination already exists with different content, `concord init` leaves it untouched and reports the conflicting path.


{#s-08fa10 <arch} If an existing `concord.json` has both guidance-directory keys or its selected guidance-directory value is not an array, `concord init` reports a settings problem and makes no setup-file writes.
* {#s-2dc54f <m-d89af7} When `concord.json` exists, `concord init` ensures `intent` is present in its `intent_directories` or legacy `dirs_intents` array, preserving every existing entry so project-owned motives remain indexed.
* {#s-41fe18 <m-d89af7} Every project initialized by Concord receives the following modularity principle as guidance, not as a motive: “The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.”
* {#s-53bba1 <m-d89af7} Concord packages the three modularity principles in `guidance/concord-defaults/modularity.md` as separate guidance markers, one marker per principle, and does not package them as default motives for initialization.
* {#s-770aa4 <m-d89af7} Every project initialized by Concord receives the following modularity principle as guidance, not as a motive: “The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.”
* {#s-78d0d7 <m-d89af7} On every successful `concord init`, Concord installs each packaged default-guidance file that is missing from the adopting project's `guidance/concord-defaults/` directory, including when initialization is rerun on an existing project. Identical installed files are left unchanged, so the operation is idempotent and later Concord releases can add defaults as new files.
* {#s-7p4m2k <arch} If the packaged default-guidance directory is missing or cannot be enumerated, `concord init` reports the error and exits nonzero without writing project setup files or creating declared directories.
* {#s-79c54d <m-d89af7} When `concord.json` exists, `concord init` ensures `guidance` is present in its `guidance_directories` or legacy `dirs_guidance` array, preserving every existing directory entry.
* {#s-f81o2l <s-2dc54f} When `concord init` adds `intent` or `guidance` to an existing settings file's directory declarations, it creates the corresponding project directory if it does not already exist, so the resulting settings remain valid.
* {#s-f82694 <m-d89af7} Every project initialized by Concord receives the following modularity principle as guidance, not as a motive: “A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.”
* {#s-fb2be8 <m-d89af7} Concord init leaves existing files under the adopting project's `intent/concord-defaults/` untouched and does not install packaged files from that directory; existing default motives remain available without being converted or removed.
