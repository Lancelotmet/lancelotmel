# English Screen · B2 / C1 collections

The student portal now includes 110 experiences from A1 to C1. This release adds 56 authored experiences (28 B2 and 28 C1), 256 interactive tasks and 56 writing briefs. Together with the existing catalogue there are 496 core assessment tasks. Each experience teaches its content through four sequential chapters before unlocking practice.

The new collections cover vocabulary and collocations, phrasal verbs, complex grammar, register, negotiation, critical reading, academic qualification and implied meaning. Eight extended reading documents and 32 two-speaker listening exchanges include explanations and bilingual learning examples. The seven assessment mechanics remain distinct: matching, sentence construction, error correction, classification, conversational choice, textual evidence and listening interpretation.

The streaming catalogue adds editorial B2/C1 collections, five level routes, skill-aware filters and navigation to the next mission within the same level and mechanic. New writing studios include a prompt, example phrases, word count, self-review checklist and a saved draft. Drafts are limited to 3,000 characters per advanced activity and are normalized server-side. The authenticated English Screen payload ceiling is increased to accommodate the expanded catalogue; other progress keys retain their original limit. Reset clears the chosen activity's lesson, answers and draft while preserving other activities and favorites.

Validation:

- All 73 automated tests passed, including coverage of the 56 new experiences, scoring, distractors, reading/listening integrity, draft normalization, reset and skill filtering.
- Next.js production build, TypeScript and standalone packaging passed.
- Authenticated integration checks used a temporary QA account: all seven engines at both B2 and C1 passed lesson gating, chapter resume, completed-state rendering, draft persistence and reset. The original lesson gate and rejection of unauthenticated writes were also checked. See `local-integration.json`.
- Browser review at 1920px and simulated 390px: catalogue, C1 listening filter, four-chapter teaching flow, sequential Vera/Nico playback state, bilingual transcript, correct-answer feedback, draft save and reload. Screenshots accompany this note. No physical-phone or independent human voice-quality evaluation was performed.
- After publication, `deployment.json` records the exact production version and `production-integration.json` records the repeated authenticated checks. Those files are generated only once the release is live.

Boundaries: the original recorded voices remain available; new B2/C1 dialogue uses distinct browser voice assignments when the device has multiple English voices. The interface labels this explicitly. Writing uses self-review, not automatic proficiency scoring. Completing activities is not a CEFR certification. Level orientation follows the Council of Europe's [global scale](https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale); the instructional texts and exercises are original.
