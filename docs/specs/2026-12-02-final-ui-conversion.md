# CIBA Approval Sequence final-UI conversion

**Status:** draft  **Owner:** curtismu7  **Tier:** 2

## Goal
Bring CIBA Approval Sequence to the approved final UI standard while preserving its complete 71-message educational sequence, ten lifelines, approval/replay states, diagram interactions and honest simulated-wire-data disclosures.

## Acceptance criteria
1. Vendor current shared files only from canonical AI-DEMO-Standalone `main` `da1b968c1eb3b4824cc2a685fb261a6a5669a052` byte-for-byte and regenerate published pins. Do not import open #865/#868 or hand-edit any shared copy.
2. Migrate to the shared final-UI header, navigation slot and honest mode dialog with no duplicate theme/text controls; preserve Postman, Reset, Present, talk track, version and AirGuard/other cast controls.
3. Preserve all 71 messages, exact phase/sequence order, ten lifelines, held booking/approval/replay/polling behavior, message detail and token/raw evidence, diagram selection/nav/zoom or pan controls, landing/mobile/desktop affordances, and teaching text.
4. Preserve API/mode/netguard behavior: default Mock, Real configuration 409 if absent, and the existing disclosure that selected Real settings are not wired to a real backend. No Real calls or new live engine are introduced.
5. Apply canonical tokens, status/message style, type and neutral selection, accessible focus and readable responsive layouts at 1600/1280/900/768/375 in light/dark. Every phase, step, payload, error, legend and critical control remains available on compact and phone layouts without destructive feature removal.
6. Add failing-first tests for changed UI behavior. Run full tests/build/doctor/content/talk-track/conformance and canonical pin/CSS/UI-pattern checks, inspecting baseline mismatches separately. Production Mock browser evidence, independent exact-head review and draft PR are required; owner visual approval and merge are separate.

## Unhappy paths
- Missing/loading/failed diagram data or token fields does not crash or fabricate protocol details.
- First/last step, held action before approval, unknown message and replay/poll boundaries remain semantically correct; no out-of-range control traps a visitor.
- Reset failure remains an error instead of a false confirmation. Cast load failure keeps raw unchanged teaching content without undefined placeholders.
- Long token/message text wraps or reveals through diagram detail; navigation stays accessible with keyboard/reduced motion and scaled phone layout.
- Missing Real configuration remains 409 and makes no outbound call.

## Out of scope
No tenant/Real calls, new sequence semantics/system security changes, new Story/agent-run features, shared-source edits, dependencies, deployment/container, recording, submodule pin, merge or other lab. Preserve canonical diagram-studio data to avoid regenerating content for unrelated reasons.

## Protected / must not break
71-message data contract, ten lifelines, three phases, exact CIBA/token evidence and normalized terminology, netguard/loopback/origin/write safety, port 7834 and no host runs on other ports, vertical cast templating/defaults, `GET /api/diagram` intact, docs/content invariants, pinned diagram-studio and all current demo features.

## Verification plan
Inventory baseline including diagram renderer and test existing navigation/selection/reset/mode behavior. Implement failing-first UI regressions and canonical vendor copies/pins. Run all gates with disclosed local fallback if Air unavailable. Start only owned no-env Mock production server on fixed safe port 7834 after showing/ensuring its availability without disrupting any existing listener; GET `/api/info` first. Exercise full message progression and both views at all widths/themes plus approval/raw/detail/error paths, keyboard and reduced motion; inspect screenshots, report network/log failures honestly. Save artifacts outside repo. Independent read-only exact implementation diff review, resolved findings and re-review precede draft publication. Stop owned resources only. No merge or deployment.
