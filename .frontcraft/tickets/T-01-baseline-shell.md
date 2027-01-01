# T-01 Baseline Shell

- ID: T-01
- Title: Offline verified baseline ledger
- Owner model / family: StepFun Step 5
- Turn budget: 25
- Turns used: current implementation turn
- Status: done

## Scope

- Files allowed to change: web shell, web styles, frontcraft artifacts.
- Out of scope: Day 2 dynamics, game mode, live Step 5 calls, brain notes.

## Rules in play

| Rule | What changes | Verify |
|---|---|---|
| TY-08 | Mono tabular figures in every numeric cell | computed style / source review |
| LY-01 | Contained horizontal table reel | static layout review; browser unavailable |
| LY-02 | 16px minimum inline shell margin | token review |
| LY-14 | Focusable named table reel with visible scrollbar | source review |
| CO-04 | Planned text role pairs | .frontcraft/contrast.md |
| CO-05 | Control and focus roles | .frontcraft/contrast.md |
| CO-08 | N/A and coverage status use text and icons | source review |
| MO-05 | Reduced-motion token path | source review |
| AX-01 | Visible focus ring | token review |
| AX-02 | Native links and buttons | source review |
| AX-06 | One h1, sequential headings, main landmark | source review |
| AX-09 | Valid html lang | source review |
| CP-04 | Every figure links to its stored World Bank URL | baseline schema tests |

## Acceptance

- [x] Floor index re-read before first edit.
- [x] Planned computed-style and source checks documented.
- [x] Screenshots at 320 / 768 / 1440 captured with Edge headless.
- [x] Role tokens only in components.
- [x] No waivers.

## Log

| Pass | Findings addressed | Result |
|---|---|---|
| build | Initial token contrast failures corrected before component build | PASS |
| fix 1 | Removed body minimum width and declared end alignment on numeric cells | PASS |
| fix 2 | Not needed | N/A |

## Hand-back note

- Edge headless screenshots and DevTools measurements are recorded under `.frontcraft/qa/`.
- Cross-family visual review was not available; no independent reviewer pass is claimed.
