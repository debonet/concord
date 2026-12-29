{#m-q7f9kd} We should add `concord remove <tag>*` but it should refuse if any of the tags are used by any other tags in the system (unless they're also being removed in this operation). So things should essentially be detached first, then they can be removed. (e.g. when replacing a #s- with a newer version).

{#m-c4n8zp} Both move and remove should also fix the caches.

{#m-90e617} The agent working in ~/@idd reports: Concord’s retirement command is still refusing a safe duplicate removal because it sees a stale payload for an unrelated Neon test, so I’m validating that exact test identity before retrying removals.
