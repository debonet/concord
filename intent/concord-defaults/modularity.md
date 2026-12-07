# Concord default motives for modularity

* {#m-sqqer8} The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.
* {#m-go6er4} A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.
* {#m-h3lqp9} The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.
