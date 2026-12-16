# Prototype verification — December 15, 2026

## Automated production-logic checks

Open `tests.html` to repeat. Result: **1,291 assertions passed** across **375 decision / clip inclusion / preset caption combinations**, covering all 27 chapter-choice paths.

Reachable combinations:

| Ending | Combinations |
|---|---:|
| The Responsible Creator | 74 |
| The Accidental Leak | 75 |
| The Broken Trust | 60 |
| The PR Crisis | 85 |
| A Quiet Morning | 81 |

Checks use the actual engine evaluator and narrative files. They cover tracked variables, decision recording, approval state, clip restoration, JSON state round trips, custom-caption examples, both conditional dialogue variants, scene references, and character expression references. They are logic tests, not 375 separate browser UI playthroughs.

## Browser verification

All five endings were reached through the visible UI in the in-app Chromium browser. Every chapter choice was exercised across those runs. Verified:

- Title, all five opening notifications, notification expansion, rewind, and all chapter transitions.
- Two characters in the meeting scene; current-speaker emphasis and changed expressions.
- Confidentiality-dependent meeting dialogue and chapter consequences.
- Clip inspection, removal, restoration, preview, publish, and empty-editor/save-draft route.
- Removing a confidential clip changed a previously risky path to the responsible ending.
- Changed morning notifications, all five ending views, Finish dialog, and replay.
- Dialogue history, instant text setting, reload/Continue from editor, Space/Enter advancement.
- Mobile 390 px layout: phone interactions, keyboard dialogue, and stacked editor.
- Desktop layout at 1440 px; iframe playback at 1280 px.
- An entire playthrough inside `iframe-test.html`; Finish delivered both `viral-post:complete` and Rise's `{type:'complete'}` to the host.
- No browser error/warning logs during the main end-to-end runs.

## Prototype limits / release checks

- Sample copy and vector figures are replaceable first-iteration assets.
- Five-minute duration is a design estimate; validate with learners after final dialogue is added.
- Custom caption checks use explicit patterns and are not a semantic classifier.
- Reduced motion and fullscreen fallback are implemented; OS-level assistive technology, Safari/iOS, Android, and a live Rise/LMS upload still need target-environment acceptance testing.
- Storage can be unavailable in sandboxed/private embeds; session gameplay continues without resume persistence.
- Audio uses synthesized placeholders and is muted initially. Audibility and final soundtrack mixing need human review after audio replacement.
