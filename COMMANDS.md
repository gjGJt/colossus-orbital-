---
title: Colossus·Orbital — Control Reference
description: Complete command and control guide for the constellation reliability simulator
---

# COMMANDS — Colossus·Orbital Control Reference

## Mission Strip (Top)
| Control | Effect |
|---------|--------|
| **T+HH:MM:SS** | Simulation time (elapsed) |
| **FLEET** | Status: NOMINAL / DEGRADED / STORM |
| **COVERAGE %** | % of serving slots (1584 total) |
| **GOODPUT GB/S** | Total throughput accounting for link quality |
| **MTTD (shadow)** | Mean time to detection (advisory mode) |
| **TP / FP / MISSED** | Predictions: true-positive / false-positive / missed |
| **SELFTEST 30/30** | Click to see all 30 self-test invariants |
| **BREAKER TRIPPED · ADVISE-ONLY** | Fleet hazard is spiked; autonomous eviction locked |

---

## Simulation Controls (Left Rail)

### Speed
- **PAUSE** — Stop advancing time
- **1×** — Real-time (default)
- **10×** — 10× speed
- **50×** — 50× speed (time-budgeted, won't stall)

### Actions
| Button | Effect |
|--------|--------|
| **RESEED** | Generate a fresh fleet (new random seed) |
| **INJECT STORM** | Trigger a Kp≈6 geomagnetic storm (SEU spike, optics degradation, Kp→SEU causality) |
| **FAIL 40%** | Correlated batch failure (40% of selected batch die instantly) |
| **LAUNCH REPLEN · +1 SPARE/PLANE** | Add 1 spare satellite per plane (capped at 3 idle spares/plane) |

---

## Eviction Policy Controls (Left Rail)

### Hazard Threshold
- **Slider** (0.0–1.0, default 0.40)
- Satellites with hazard ≥ threshold are **flagged**
- Only armed mode will **evict** them

### Rate Limit · Safings / Plane / Tick
- **Slider** (1–8, default 2)
- Max simultaneous safings per plane per tick
- Prevents chaos during mass-flag events

### Breaker · Fleet-Hazard Trip
- **Slider** (0.2–0.9, default 0.45)
- If fleet mean-hazard exceeds this, breaker trips → armed mode → advise-only
- Safeguard: if everything is hazardous at once, it's probably the model lying, not 1,584 dying satellites

### ARM Toggle
- **ADVISE-ONLY** (default) — System predicts but never evicts
- **⦿ ARMED · AUTONOMOUS** — System evicts automatically based on threshold
- **BREAKER TRIPPED · ADVISE-ONLY** — Breaker has locked out autonomous eviction

---

## Views & Selection

### Wireframe Globe (Top Left)
- **Click any dot** to select a satellite
- **Dots colored by hazard** (slate → amber → red)
- **Rotating view** shows orbital geometry
- Dots inside earth = eclipsed, outside = sunlit

### Plane × Slot Heatmap (Bottom Left)
- **72 columns** = orbital planes (P00–P71)
- **22 rows** = slots per plane (S00–S21)
- **Cell colors** = satellite status + hazard
  - Slate/amber/red = healthy/degraded with hazard ramp
  - Gray = safe-mode (safed but still counted)
  - Black with `/` slash = **unmanned** (awaiting spare)
  - Dark = failed (dead)
- **Click any cell** to select that satellite (or focus on unmanned plane)
- **White outline** = currently selected vehicle
- **Light blue column** = selected plane

---

## Right Rail — Details

### Hazard Leaderboard (Top Right)
- Top 10 flagged satellites by hazard
- Click any row to select that satellite
- Columns: SV-ID, Plane·Slot, ΔRx (ISL link degradation), Hazard score
- **⚑ flag** = currently flagged (hazard ≥ threshold)

### Vehicle Detail (Middle Right)
- Select a satellite in either view to populate
- Shows: Vehicle ID, Plane·Slot, Launch batch, Status, β angle (sun angle), Hazard breakdown
- **Nearest DTW match** — which historical failure signature this vehicle most resembles
- **Sparklines** — Battery SoC, ISL Rx level, Reaction wheel current (past 90 samples)

### Event Ledger (Bottom Right)
- Real-time log of system events
- **FLAGGED** (amber) — satellite crossed hazard threshold
- **HARD FAIL** (red) — satellite failed (hard degradation)
- **SAFED** (blue) — satellite evicted to safe-mode
- **Replenishment manifest** — spares launched
- **Slots backfilled** — spares rerouted to empty cells

---

## Typical Workflow

1. **RESEED** → Fresh fleet, all nominal
2. **INJECT STORM** → Watch hazard climb, BREAKER TRIP
3. Adjust **HAZARD THRESHOLD** to see flagging sensitivity
4. Toggle **ARM** to armed mode → watch autonomous evictions (if breaker not tripped)
5. **FAIL 40%** on a batch → coverage dips
6. **LAUNCH REPLEN** → spares fill gaps, coverage recovers
7. Click cells/dots to inspect individual vehicles
8. Click **RUN STRESS & SOAK** to run full test suite

---

## Key Metrics to Watch

| Metric | What It Means |
|--------|---------------|
| **Coverage** | % of 1,584 slots actively serving (100% = full capacity) |
| **Goodput** | Effective throughput (penalized by link quality degradation) |
| **Flagged** | # of satellites above hazard threshold (waiting for eviction if armed) |
| **Failed** | # of hard-failed satellites (dead, no longer recoverable) |
| **Safed** | # in safe-mode (evicted but recoverable if hazard clears) |
| **MTTD** | How much warning time predictions give before actual failure |

---

## Signal Layer (Advanced)

### What the System is Measuring

- **Rx (ISL link level)** — Optics degradation / pointing drift. Severe → link loss → traffic reroute.
- **Battery SoC (state of charge)** — Capacity fade. Low SoC → power budget constrained → payload shutdown risk.
- **Reaction wheel current** — Bearing micro-oscillations growing with wear. High variance → imminent jam.
- **SEU / ECC count** — Radiation-induced errors. Spike during SAA passes / solar storms → correctable errors now, uncorrectable later.
- **β angle (sun angle)** — Determines eclipse fraction & solar power. Low β → long eclipse → deep discharge risk.

### How Hazard is Scored

Each channel (Rx, battery, wheel, SEU) is scored 0–1 independently, then combined via **noisy-OR**:
- A single channel at 0.9 hazard → fleet-level risk ~0.9 (one imminent failure is one imminent failure)
- Multiple channels at 0.5 → roughly 0.75 (multiple stressors compound)
- The **Nearest DTW match** tells you which historical failure mode (SV-1123 optics decay, SV-0907 battery sag, etc.) this vehicle tracks.

### Policy Logic

- **Threshold 0.40** (default): Flag when predicted risk ≥ 40%
- **Rate limit 2**: Safely evict max 2 per plane per tick (prevents cascade)
- **Breaker 0.45**: If 45%+ of fleet is flagged simultaneously, it's a model fault → trip breaker → advise-only
- **Holdout 5%**: ~5% of flagged satellites never evict (stay running to measure true failure rate vs. predictions)

---

That's the complete control panel. Everything you need to stress-test the constellation's reliability.
