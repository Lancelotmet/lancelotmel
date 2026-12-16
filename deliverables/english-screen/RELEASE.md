# English Screen

## Scope

- One home sign-in control; canonical private route `/portal/academico` and full navigation after authentication.
- Twelve English learning experiences across listening, conversation, grammar, vocabulary, reading and games; levels A1, A2 and B1.
- Original Frecuencia Muerta art, 48 bilingual dialogue lines, contextual word meanings and browser speech synthesis, sentence construction explanations and 36 exercises with corrective feedback.
- Per-account private progress, favorites, resume, retry after save failure and verified session ownership. Practice completion is not an academic grade.
- Existing academic agenda, classes, payment and support routes remain available with their enrollment/attendance access rules.

## Authorized project initialization

Owner confirmed replacement of unavailable Supabase `soromrfdvzknrnftlvkz` with the empty project `tskhwglosvfkkmyonsqx`. Applied existing schema and academy migrations in one transaction, excluding example marketplace products. Initialized private progress bucket and seeded the 93 existing support resources and 22 media records. Created the requested learner account and verified password authentication. No enrollment, attendance, payment or previous-project account data was invented or migrated.

Render service: `srv-d8uqkbe8bjmc73810jog`, repository `Lancelotmet/lancelotmel`, branch `main`. Updated all five Supabase URL/public/server environment entries to avoid old-key precedence conflicts.

## Validation

- Production build and TypeScript passed; standalone runtime prepared.
- All 54 project tests passed, including content coverage, word meanings and progress sanitization.
- Authenticated HTTP integration against the new database passed: private catalog, anonymous redirect, unauthorized save rejection, invalid payload rejection, saved progress, reload persistence, owner derived from the verified token, public storage denial and academic dashboard. Test progress was restored afterward.
- Desktop browser review covered catalog, scene, dialogue playback, clickable contextual meaning, colored grammar structure and incorrect/correct exercise feedback.
- Speech voice and word-boundary precision depend on the browser's speech engine. No human-recorded audio or automatic pronunciation scoring is claimed.
- A full manual playthrough of all twelve experiences and testing on a physical phone are not claimed.

Public deployment verification is recorded separately in `production-integration.json` after release.
