# Childlike Typing Lab — Codex Implementation Brief (v1.0)

## Mission

Build a genuinely delightful typing arcade, not a collection of generic quizzes. Keep Touching Childlike: curiosity, experimentation, surprise, personal growth, and agency. The current single-file v0.1 is a working prototype, not a visual or architectural constraint. Create the next version as an original game, preserving the public GitHub Pages URL and the three existing concepts. No copyrighted game assets or copied source-site text.

## Deliverables and execution

Implement, test, and ship the full P0 scope below; proceed into P1 where time permits. Do not stop at mockups, TODOs, or a plan. Use actual playable systems, original content, and clear onboarding. Keep deployment static, client-side, and compatible with the repository subpath. Commit changes and verify the GitHub Pages site. Update README to reflect actual behavior, not aspirations.

## Product experience

The portal is an arcade/laboratory: large expressive original game artwork, clear world cards, previews, difficulty/time labels, records and achievements, daily experiment, random expedition, keyboard navigation, responsive layout. Each game must have a distinctive visual identity, interaction and reward loop. Design an original visual language: midnight indigo, warm luminous accents, playful geometry and handcrafted vector illustrations. Avoid generic dashboard templates, repetitive emoji grids, and UI that resembles existing proprietary games. Include an optional calm/reduced-motion setting, high contrast, sound mute, and accessible focus indicators.

### P0 — Core engine and 3 complete games

Shared typing engine:
- Japanese prompts with reading and displayed romaji; accept alternative valid spellings (shi/si, chi/ti, tsu/tu, fu/hu, sha/sya, ja/zya, small kana, sokuon, nn/n where unambiguous). Implement deterministic prefix matching with a tested romanization graph; document and test edge cases. English and punctuation support.
- Responsive keyboard input, prevent accidental IME interference, keyboard/mobile support, correct and incorrect visuals, caret, optional key hint, pause/resume, count-in, replay, escape confirmation, focus and visibility handling; no timer drift or phantom inputs. No paste scoring or synthetic multi-character submissions.
- WPM/CPM (clearly define units), accuracy, errors, combo, per-character timing, consistency, progress, results, personal best by mode and difficulty. Avoid fabricated statistics or counting paused time. Local only.
- Practice, standard, expert. Adjustable sound and music volume; original synthesized SFX only with user activation. Visuals never obscure the typing target.
- At least 30 original prompts per Japanese mode, 100 English words/phrases in Dash; varied content and difficulty. Verify science facts, keep reading/romaji aligned, avoid repeating prompts in a run.

**01 — Cosmic Expedition / 宇宙探究**
- A sequence of original explorable worlds: Earth, Moon, Solar System, deep space. Five to ten prompts per expedition; each completed prompt powers a spacecraft and reveals an illustrated discovery.
- Constellation map, star fragments, discoverable science cards (short, accurate explanations), mission summary, mastery by world. Optional relaxed mode with no clock penalty.
- Distinct levels, discovery collection, unlock rules based on completed play (never paywalls). First level always available. The player can inspect discovered cards after play.

**02 — Garden of Curiosity / ことばの庭**
- Typing creates a procedurally animated garden rather than repeating emojis. Each completed original prompt grows a seed into a plant. Accuracy/combos influence decorative variation without punishing mistakes.
- Choose garden theme (spring, moonlit, autumn); discover original plant designs. Practice mode is deliberately unhurried.
- Garden persists locally, with a collection view and session reflection. Offer a deliberate clear/reset with confirmation. No real-life personal data collected.

**03 — Typing Dash / 60秒ダッシュ**
- A fast-paced word arcade with 30/60/120-second rounds, distinct speed effects, combo multiplier, optional countdown and restarts. Challenge leaderboard is strictly local (no multiplayer or fabricated public rankings).
- Show live score, streak, remaining time and target; difficulty based on word length and complexity. Summary includes accuracy and missed keys; offer targeted practice.
- Ensure time expiry is exact even after hidden tabs; pause when visibility changes by default, clearly communicate behavior.

### P0 — Portal-wide functionality
- Player profile nickname stored locally, opt-out, reset/export/import of versioned save data with validation and size limits; no remote service required.
- Achievements and discovery journal (first finish, accuracy milestones, streaks, explorations). Genuine unlock conditions, no fake rewards.
- Personal statistics: session history, per-mode trends, recent games, bests; labels and accessible charts. Don't pretend empty data exists.
- Daily challenge seeded by local calendar date, deterministic content/order, one day's history; random mode button. No artificial pressure, streak loss warnings, or compulsive mechanics.
- Learn/play/help pages; first-time walkthrough, keyboard shortcuts, score formula, privacy explanation, credits and settings.
- Use original icons/art, no external tracking or CDN dependency. Support offline use after first successful visit if easy to implement with cache versioning; otherwise label offline support P1.

### P1 — Expanded experiments
- **Serendipity:** cross-topic mystery prompts with discoverable cards and no spoilers; choose curiosity topics, shuffle and collect.
- **Boss Lab:** original typing encounters with telegraphed patterns, multi-stage words, optional practice, no recognizable franchise assets.
- **Rhythm Lab:** original generated rhythm cues (no copyrighted music), adjustable tempo, optional metronome, accessible visual beats; separate timing from normal accuracy score.
- **Sandbox / Creator Studio:** input your own Japanese reading/romaji or English text, preview, validate, difficulty and mode settings, save/export/import local packs as documented JSON. No remote AI API keys. Include safe text rendering and schema checks.
- Offline PWA with installation guidance, versioned service worker, an update prompt, and no stale-cache trap.
- Keyboard heatmap with missed-key counts and custom drills; progressive difficulty; daily and weekly challenge archive; bilingual interface; custom themes.
- Replay ghost based on local event timing (optional; never sends input to a backend).

### P2 — Future ideas only
Multiplayer, shareable challenge URLs, public score server, AI-generated content. Do not build or claim online capabilities without an explicit separate backend/security/privacy decision.

## Engineering

Prefer small ES modules or a minimal Vite build with configured repository base path; don't adopt a dependency solely for visual decoration. Suggested structure:
- src/core: romanization, engine, scoring, clock, seeded RNG, save migration, audio
- src/content: original curated JSON packs with validation
- src/games: mode-specific state and rendering
- src/ui: portal, result, settings, collection, stats, accessible components
- tests: engine/scoring/clock/save unit tests and browser end-to-end tests
- public: self-authored SVGs, icons, manifest if PWA
- docs: implementation decisions, rules, content contribution format

Migrate existing childlike-* localStorage bests when feasible; do not silently clear existing records. Use defensive storage parsing, version schemas, textContent or escaped templating, no innerHTML for untrusted user content. Keep keyboard event listeners lifecycle-scoped. Avoid hidden interval leaks. Preserve navigation with back/forward and hash links; direct game links must work. Build output must load under /childlike-typing-lab/.

## Test and release gates

1. Unit tests for romaji alternative paths, small kana, double consonants, nn/n, invalid keys, scoring and time expiration, pause, seeded challenge, save data migration/reset/export/import.
2. E2E: open portal, each game start→correct/wrong inputs→finish→results→replay, pause/resume, Escape and back, settings saved after refresh, daily challenge, mobile layout and keyboard focus.
3. Test no-paste scoring, repeated key handling, IME composition, hidden tab, corrupted save, reduced motion, mute, empty statistics and browser console errors.
4. Verify actual build and published URL, capture desktop/mobile screenshots, ensure assets and routes work below project path.
5. README and changelog: distinguish shipped functions from roadmap; include visual screenshots when genuine, controls, mechanics, data policy, architecture, development commands and testing.
6. Provide a concise release report listing implemented scope, test commands/results, known limitations, commits and published URL; do not claim tests or publication that were not verified.

## Acceptance checklist

- [ ] Original, polished, cohesive portal and three genuinely distinct playable worlds
- [ ] Flexible Japanese input, robust scoring, timer and navigation
- [ ] Full session results, persistent records, collection, achievements, settings and help
- [ ] Curated content at required volume; factual checks for science copy
- [ ] Daily challenge and personal stats, validated save/reset/import/export
- [ ] Responsive, accessible, original visual/audio assets
- [ ] Automated regression tests and GitHub Pages deployment verified
- [ ] P1 scope attempted after P0; deferred items explicitly reported

## Definition of delight

A new visitor understands where to click within five seconds. The first session gives a satisfying reveal within a minute. The three games do not feel like reskins of the same quiz. The player has reasons to return besides speed, and can always choose to just explore. When a feature conflicts with these goals, simplify it.

Keep Touching Childlike.
