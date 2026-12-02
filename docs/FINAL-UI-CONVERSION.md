# Final UI conversion: ciba-approval-sequence-LAB

Date: 2026-12-02   Standard: `docs/specs/2026-11-29-final-ui-standard.md` @ `da1b968c1eb3b4824cc2a685fb261a6a5669a052`   PR: pending
Classification: agent run none · business story yes · Story no · take/e2e none
State at the end: NOT COMPLETE: owner visual approval and merge remain outstanding

- [x] 2 Palette and shared packages: canonical `standalone-ui.css`, `th-bridge`, TopMenu, ModeModal and JsonPane CSS are byte-equal to the read-only canonical sources; documented pins regenerated and pin tests pass. No DIVERGED or vendored hand edits; open #865/#868 excluded.
- [x] 3 Header: shared TopMenu, one View menu, neutral shell-selected controls, two hash-linked tabs in the navigation slot, direct at >=1200px and in the compact sheet below 1200px. Theme and text size persist only through View; no duplicate controls or OS override. Reset, Present, Talk track, Help, Postman and version remain.
- [x] 4 Mode modal with honest lines: existing `/api/mode`, server data and disclosures preserved. Real is unavailable without credentials and is not tested or wired to a new backend; Mock preserves the complete simulated sequence.
- [x] 5 Agent run: N/A — no AgentRunTab or agent-run package. No Motion or new Sequence/Flow feature added; the existing diagram remains.
- [x] 6 Story: N/A — no `web/src/story/` or `/api/story`; the five-section teaching talk track remains.
- [x] 7 Ping names applied where the lab owns the text: existing official product names and protocol terms retained; no vendored labels or immutable Privilege names changed.
- [x] 8 Airline default: rechecked AirGuard Airlines plus retail, health and finance fallbacks; generated TalkTrack and content-pack match their sources.
- [x] 9 Take/e2e: N/A — no video take or checked-in e2e. Scratch production Playwright verification was used instead; no recording made.
- [x] 10 README, CLAUDE.md, content-pack, shelf entry match: existing feature and Mock/Real documentation remains true; generated `content-pack.json` and `docs/talk-track.md` are unchanged after regeneration.
- [x] 11 Tests, css, pins, ui-patterns and ui-standard results recorded below.
- [x] Browser: 1600/1280/900/768/375, both themes, reduced motion, all 71 details, long token bodies and diagram navigation; screenshot inspection done.
- [ ] Independent review: initial review of `d2a10a654294d6673c8a3d6d993f47e2adb0af5f` returned CHANGES REQUIRED (two P1/four P2 findings). Re-review of `9439d28a049c443ae961f14d56dfbf9c4aa4b531` confirmed all six resolved but found a duplicate desktop Postman/header-wrap P1. The compact child now follows the shared `hide-sm` contract with explicit desktop geometry regression coverage; a final exact-head review is pending.

## Verified behavior

- All 71 messages, ten lifelines and three phases are preserved from the original diagram data. Search, held booking, human approval, replay and polling remain in their original order; full teaching details, tokens/raw JSON, expansion and diagram controls remain available.
- Cast/default vertical behavior, flow/talk hashes, presenter/reset/help/version/Postman, FlowTab teaching detail and loading/errors remain. Reset and mode failures are visibly announced; reduced-motion programmatic scrolls request instant behavior.
- The default remains Mock. No credentials, tenants, Real selections, deployments, containers, recordings, submodule pins or new dependencies were used or changed.

## Commands and results (local fallback; Air hostname unreachable)

- `npm test`: 29 server + 31 web (6 files) + 12 script tests pass; shared-source pin tests, bridge pin, immutable CI test-step pin and `check-ui-standard.sh` pass in the suite.
- `npm run build`: Vite, 90 modules transformed, production `web/dist` built successfully.
- `npm run doctor`: all checks pass including 71-step contract, pins, Mock-only configuration and `port-free: 7834`.
- `npm run content-pack`: valid and idempotent; `npm run talk-track`: generated file unchanged; `npm run conformance`: 27 PASS, 0 failed, 0 advisory warnings.
- Canonical `cmp` loop verifies eight carried files byte-equal. `check-pins.sh`: TopMenu and ModeModal OK. Corrected `JsonPane.css.sha256` plus TopMenu, ModeModal and standalone stylesheet pins pass local commands. The `th-bridge.css.sha256` is regenerated from the canonical file's actual SHA-256 (`69a5861c…`): canonical's stale pin says `267c3e01…` and is not copied as if it were valid; a new regression test checks the actual bytes.
- `check-css.sh`: exit 0; existing role-colour metadata, canonical fallback-token and ID-selector advisories only. `check-ui-patterns.mjs`: both flow and talk enforced routes PASS, two informational simulator-colour/band notes. No old bare theme/mode/font selectors in changed tests.
- `check-no-ai-attribution.sh`: 0 tracked files and 0 credited commits; `git diff --check`: clean. Both the standalone stylesheet check and `npm test` explicitly receive the canonical immutable SHA URL in CI, avoiding a mutable-main follow-up request.
- Canonical `ui-walk.mjs`: four desktop/phone light/dark runs plus both reduced-motion phone runs clean with zero serious/critical axe findings. Initial returned `NaN` was my malformed shell command and was corrected before recording results; no application defect or expected-red excluded.
- Independent-review corrections: Help restored through the shared `help` prop; Postman retains its two-file collection/environment download in the compact navigation slot; compact tab selection dismisses the sheet without manual masking; the menu hit-tests above the fixed detail panel at widths below 1200px. New focused and full production-browser assertions cover all three behaviors.
- Production Mock: first request `/api/info` reports `mode/source: mock`, `simulated: true`, `realAvailable: false`, version `0.2.0`; owned no-env loopback server uses fixed port 7834 and isolated `HOME` with `STANDALONE_ENV=/nonexistent/none`.
- Ten-cell production Playwright matrix covers full 71-step walkthrough, 10 lifelines, 3 phases, approval/held/replay/pending, details, JSON controls, keyboard and focus, reset failure/recovery, View/theme/text controls, playback, presenter/talk track, reduced-motion instant scrolling and external-request collection: zero page exceptions, zero external requests and zero axe violations.
- Ten-cell layout regression: zero horizontal document overflow; direct navigation at >=1200 and compact menu/tab access below; ten-lifeline overview keyboard focus and phone mode/cast content retained. Representative approval/header/menu screenshots inspected at all sizes and both themes; artifacts are outside the repository.
- Failing-first coverage: shell controls/navigation/reset, diagram semantics, style floor and token checks, source pins and browser contrast/geometry failures were addressed before the final passing gates.
- Machines/limits: Air remains unreachable (`Could not resolve hostname curtiss-macbook-air.local`), so this small suite/build was run locally as disclosed. Existing `npm ci` audit: 1 moderate and 2 critical; dependencies unchanged.
- Fleet drift: EVALUATION EXCLUDED. This standalone worktree's authoritative comparison is the byte-equality loop above; the fleet script reads origin/main and its external registry allowlist, which cannot represent the target relative-path branch uniquely. This exclusion must not be construed as an allowlisted green check.

Parked (step, what it waits for, PR number): owner visual acceptance; no component or implementation item parked.
Blocked (the question for the owner): none app-specific; canonical #865/#868 and fleet allowlist exclusions explicitly accepted for this run.
Expected red (and main baseline): none identified; baseline main CI `46349895961` was successful. Detect detector: two canonical-only warnings (`mode-modal.css` top accent and shared sheet marker); no local source-warning family.
