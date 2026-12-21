# The Viral Post

A complete, buildless visual novel prototype for **Before You Post: Responsible Social Media Use for Tech Employees**. All people, applications, companies, and incidents are fictional. Concise sample story copy and original vector illustrations are intentional placeholders. Target play time: roughly 5 minutes, depending on reading and review speed.

## Run

Unzip the package and open **index.html** in a modern browser. No installation, server, account, API, or internet connection is required. Keep the assets beside the HTML. Audio begins muted; select **Sound on** to enable synthesized prototype music and effects. For authoring, any static server also works.

The game uses a fixed 1600 × 900 stage. It scales to fit the available window or iframe at 16:9. Use **Fullscreen** to fill the available screen while keeping the entire stage visible. The editor and expanded notifications can scroll within the stage. Your current playthrough and preferences are stored locally when browser storage is available; blocked storage never prevents play. Refresh, then select **Continue** to resume the current scene. A completed ending can be replayed; **Finish story** clears its saved run.

## Local development

Run `node dev-server.mjs` with Node.js 22 or newer, then open `http://127.0.0.1:5173/`. CSS changes update in place. HTML, scripts, and asset changes refresh the preview automatically. Open `http://127.0.0.1:5173/tests.html` for the regression tests. The standalone game does not depend on the development server.

## Files

- `index.html`: entry point and minimal shell.
- `styles.css`: palette, typography, layout, animation, responsive rules, reduced motion.
- `game-engine.js`: dialogue, character layers, choices, phone, rewind, post editor, audio, saving, and completion.
- `story-data.js`: scenes, conditional lines, decisions, clips, captions, initial variables, background paths, audio paths, integration settings.
- `characters.js`: character identities, body artwork, expression paths.
- `endings.js`: ordered ending rules and editable outcomes, feedback, messages, and illustration paths.
- `assets/backgrounds/`: five original SVG environments.
- `assets/characters/`: transparent, waist-up character bases.
- `assets/expressions/`: three aligned facial overlays per character.
- `assets/illustrations/`: five distinct ending illustrations.
- `assets/audio/`: optional replacement audio destination. Null paths use synthesis.
- `assets/icons/`: favicon.
- `tests.html`, `tests.js`: production-logic regression suite; open `tests.html` to run.
- `iframe-test.html`: host-course smoke test that displays completion messages.
- `QA.md`: verification results and known prototype limits.

## Edit dialogue and narration

Open `story-data.js`. Each scene has an ID, chapter title, timestamp, location, background, transition, sound effects, dialogue, character list, choices, and next scene ID where applicable. Dialogue is an ordered array:

```js
dialogue: [
  { speaker: 'Me', text: 'A short first-person narration.' },
  { speaker: 'Maya', text: 'An editable spoken line.' },
  { narration: 'A first-person line without an explicit speaker.' },
  {
    speaker: 'Maya', text: 'I noticed the camera earlier.',
    when: { variable: 'privacyRisk', operator: 'gt', value: 0 },
    elseText: 'Thanks for asking first.'
  }
]
```

`Me` displays as YOU. Conditions support `eq`, `gt`, `lt`, and `includes`; use an exact initial-state variable name. Keep scene and choice IDs unique. Copy uses plain text and is escaped before display. Do not add HTML to dialogue. Screen furniture is in the engine; story-specific prose belongs in the data files.

Click the dialogue area to advance. Clicking while typing completes the line. Space and Enter work too. Choices are native keyboard-focusable buttons. Tab reaches controls; Escape closes dialogs. History records dialogue, including consequences. Settings offers relaxed, standard, quick, and instant text.

## Replace character artwork

Change paths in `characters.js`. Use transparent SVG, PNG, or WebP files with a consistent canvas and anchor. Current artwork and facial overlays share a **1600 × 900** viewBox with the body around the center. Overlay files must align with the base. You can use complete rendered character variants instead: make the base transparent and put the full variant in each expression path.

Scene character entries support `id`, `position` (`left`, `center`, `right`), `expression` (`neutral`, `warm`, `concerned`), and optional `pose` (`relaxed`, `attentive`, `reflective`). The current speaker is highlighted. Multiple characters can share a scene. Choices can specify an expression change. Add expressions or replace poses in the registry/CSS without changing the dialogue engine.

## Replace backgrounds and ending art

Change the `backgrounds` map in `story-data.js`. Scene `background` fields refer to map keys, so PNG/WebP paths work without engine changes. Wide 1600 × 900 or larger artwork works well. Keep important details clear of the bottom dialogue area and side characters. The title vignette and editor thumbnails use the same mapping. Ending illustration paths live in `endings.js`.

Original SVGs are editable source artwork; no stock photography, external fonts, or remote assets are used. The editorial vector figures are prototype art rather than final anime illustrations.

## Add a scene

1. Copy an existing dialogue scene under `STORY.scenes` and give it a unique matching key/ID.
2. Choose a background key, character entries, timestamp, location, and short dialogue.
3. Add three choices if desired, each with a consequence.
4. Set `nextSceneId` to an existing scene; point the preceding scene to this scene.
5. A choice's optional `nextSceneId` overrides the scene's default, enabling separate branch scenes that can later rejoin.
6. Use `transition: 'fade'` (default), `'none'`, or the dedicated rewind scene type. Audio cues use `soundEffects` and the audio map.
7. Play the new route. The supplied test suite validates current links, but update its chapter list/combinations when adding decision chapters.

Available scene types: `dialogue`, `phone`, `rewind`, `editor`, `ending`. New dialogue scenes require no engine edits. New screen *types* require a renderer.

## Choices, consequences, and tracked state

Each choice can include:

```js
{
  id: 'example-shot',
  label: 'Choose a carefully framed shot.',
  changes: { coworkerTrust: 1, approvalStatus: 'approved' },
  expression: 'warm',
  clip: {
    id: 'example-clip', title: 'Window light',
    detail: 'A specific description of what the audience can see.',
    risk: null, level: 0, background: 'office'
  },
  consequence: 'I check the frame and record a few seconds.',
  nextSceneId: 'lunch'
}
```

Numbers in `changes` add to their existing values; strings replace their values. Omit `clip` to record nothing. Supported clip risk keys in the current ending aggregation are `confidentiality`, `privacy`, and `conduct`, or `null` for benign footage. No numerical risk scores are displayed during play.

The state tracks confidentiality, privacy, professional conduct, approval, coworker trust, collected and published clip IDs, caption ID/text, and decisions. The editor includes every recorded clip initially. Selecting a thumbnail inspects it; removing or restoring changes the published set. Captions can be selected or edited (240 characters). Preview shows only included clips. A private draft publishes no clips. Publishing an empty video prompts the player to save the draft instead.

## Configure endings

`ENDING_RULES` in `endings.js` is ordered: the **first match wins**. Evaluation creates derived values from the published clips:

- `publishedCount`
- `publishedConfidentiality`
- `publishedPrivacy`
- `publishedConduct`

Current priority: no published clips → Quiet Morning; confidential footage → Accidental Leak; unconsented footage → Broken Trust; unapproved teaser or announcement caption → PR Crisis; otherwise → Responsible Creator. Multiple issues use that priority to choose one primary ending. The decision summary still records the complete route.

Removed clips do not contribute to published risks. Earlier actions still affect reactions and trust; removing a recording does not imply that trust has automatically been repaired. Approval in the sample story applies to the **specific exterior clip**, not blanket permission for all footage.

Caption risk uses editable `captionRiskPatterns` in `story-data.js`. The three presets have deterministic outcomes; custom wording is checked against those explicit patterns. This is a prototype rule system, not semantic content moderation. Extend the patterns and test representative captions when final story copy is approved.

Each ending has a title, kicker, illustration, outcome, feedback, and four follow-up messages. Update all of them together. Use `tests.html` to confirm the five routes remain reachable.

## Audio and motion

The prototype uses Web Audio synthesis for a soft music bed, office ambience, notification, alarm, selection, and rewind effects. To replace a cue, add a local audio file and change its `STORY.audio` path from `null` to e.g. `assets/audio/notification.wav`. `music` and `office` loop; effects play once. Sound preferences persist locally. Browsers may require a user gesture before audio begins. CSS and typewriter/rewind timing respect `prefers-reduced-motion`.

## Export and embed in Rise 360

Use **The-Viral-Post-Rise360.zip** as supplied. Its `index.html` is at the ZIP root and all paths are relative. The source folder is also directly editable. To rebuild after editing, compress the **contents** of the project directory, not its enclosing folder. Include the six runtime files and the complete assets tree. Do not add a parent folder around `index.html`.

In your Rise lesson, choose **All Blocks → Code → Upload project**, then select the ZIP. Set content width wide and allow enough block height for the stage (about 800–900 px on desktop; mobile/editor views may need vertical scrolling). Preview desktop, tablet, and phone. This uses a Code Block, not a Code Snippet block. Actual availability depends on your Articulate plan.

The Finish action sends Rise's supported message `window.parent.postMessage({ type: 'complete' }, '*')`. Enable **Set completion requirements** and add the appropriate Continue block when you want course progression to depend on finishing. This is controlled by `STORY.integration.riseCompletion`; set it to `false` to disable the Rise-specific signal.

The implementation follows [Articulate's Code Block documentation](https://www.articulatesupport.com/article/Rise-360-How-to-Use-Code-Block). Validate the uploaded package in your actual course and LMS; the prototype has been tested in a local iframe, not inside your Rise account. Articulate notes that exported course Code Blocks need a training host for playback rather than a local course-export preview.

For another host:

```html
<iframe src="the-viral-post/index.html"
  title="The Viral Post"
  style="width:100%;height:900px;border:0"
  allow="fullscreen; autoplay" allowfullscreen></iframe>
```

Avoid a fixed short iframe height on mobile. Fullscreen may depend on the host's iframe policy. The game shows a usable fallback when fullscreen is denied.

## Optional completion integration

Finish emits a `viral-post:complete` CustomEvent, invokes `window.onViralPostComplete(detail)` if defined, and posts the same payload to its parent. The payload contains `type`, `version`, `ending`, and the decision summary. Nothing is sent to a backend. Set `integration.targetOrigin` to a known host origin if your hosting arrangement permits; `'*'` supports arbitrary Rise embedding.

```js
window.addEventListener('message', event => {
  if (event.source !== gameIframe.contentWindow) return;
  if (event.data?.type === 'viral-post:complete') {
    console.log(event.data.ending);
  }
});
```

A host should verify the iframe source and expected origin. There is no SCORM package or LMS score reporting; the Rise completion hook is a block-completion signal. `iframe-test.html` shows both completion payloads when you finish the embedded game.
