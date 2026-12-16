# English Screen: voices, practice and restart

2026-12-16

Three HeyGen voice recordings cover Vera, Nico and the narrator: 42 of 48 dialogue lines. Control / Estación use an English browser voice for the remaining six lines, as explicitly approved after the provider rejected that generation for quota. Word playback and subtitle highlighting use actual recording timestamps.

All 12 activities now offer contextual dictation (four phrases each) and dialogue reconstruction, alongside the existing 36 graded questions. Guided listening, listening without text and character interpretation support different practice approaches. Character interpretation pauses for the learner and does not record or grade their pronunciation. Additional practice is session-only and does not change the three-question score.

The restart action is always available. It clears the current activity's solved questions, completion, scene position, answers, hints and local practice state; stops playback and pending continuation; and saves the reset to the account. Favorites and other activities are preserved. The previous action was available only after completion and cleared only part of the player state.

Validation before publication:

- 58 automated tests passed, including all 12 activities' incomplete/completed reset, reload serialization, preserved unrelated progress, voice coverage and timestamp/text alignment.
- Next.js production build and TypeScript passed.
- Native Brave review: authenticated local portal, reset from scene 4 to scene 1, answer saved as 1/3 then reset to 0/3, successful save indication, automatic Nico-to-Vera playback with visible word highlighting, and character-mode pause. New dictation controls were inspected.
- Audio generation and browser playback are verified technically. Subjective listening quality and a physical mobile-device walkthrough were not verified in this environment.

Audio provenance: `public/stream/AUDIO-CREDITS.md`. Production verification is recorded separately after deployment.
