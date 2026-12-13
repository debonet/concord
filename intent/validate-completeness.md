# Validation result clarity

* {#m-musv03} USER: Implement this suggestion:

  this seems like a bug:
  Concord itself is running. The current problem is that our new passkey spec hasn’t been fully connected to its evidence: one requirement still has a placeholder ID, and several requirements lack test or implementation links. The test-refiner caught that but cannot change production code, so I need to handle the fix separately.

  npm run validate still says Gate: pass because these requirements aren’t marked complete yet. That makes “pass” easy to misread: it means the current gate found no blocking errors, not that the passkey work or its evidence is complete. Earlier, stale Concord cache data also made the reports confusing; that’s no longer the current issue.

  • Explored
    └ Search Statement ids|placeholder|complete|Gate: pass|underived|unstamped|not
             complete|draft|uncovered|coverage in spec-map.md
  • Explored
    └ Read spec-map.md
      Read concord-process.md
  Yes, there’s a real clarity problem, though the behavior is currently specified. A spec is treated as complete only when its first nonblank line after the title is exactly Statement ids: complete. Missing links and placeholder IDs in an incomplete spec are reported, but generally don’t block the gate. So Gate: pass means “no blocking findings,” not “all current specs are fully evidenced.” That distinction is in spec-map.md and concord-process.md.

  If the passkey spec is marked complete and still has a placeholder or missing required links, validate passing would indicate a checker bug. Otherwise, the gate is behaving as designed, but its output is easy to overread. A useful fix would be to show incompleteness separately from the gate result, such as “Gate: pass; 1 spec incomplete; 1 placeholder; N missing evidence links.”
