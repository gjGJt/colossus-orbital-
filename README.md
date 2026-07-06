# Colossus-Orbital — Constellation Reliability Twin

Interactive simulator for Starlink-style satellite reliability prediction. Uses DTW trajectory matching, shapelet precursors, Granger lag analysis, and noisy-OR hazard scoring to predict satellite degradation before hard failure. Runs an autonomous eviction policy with rate limiting, a circuit breaker, randomized holdout, and spare management.

## Quick Start

    node wrap.mjs      # builds index.html
    node runtests.mjs  # runs the 30-test harness

Open index.html in any browser. No dependencies. Deterministic (seeded RNG).

See COMMANDS.md for the full control reference.
