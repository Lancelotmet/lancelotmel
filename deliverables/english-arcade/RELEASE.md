# English Screen — 42 new missions

The catalogue grows from 12 to 54 experiences. The 42 new missions contain 204 authored tasks across seven interaction types. Every type has six missions: two A1, two A2 and two B1.

| Game type | Interaction | Tasks |
| --- | --- | ---: |
| Conecta palabras | Match English words and contextual expressions to meanings | 36 |
| Construye la señal | Assemble sentence tiles and submit the complete message | 24 |
| Taller de errores | Find the wrong token, then select its grammatical replacement | 24 |
| Central de clasificación | Send a card to its semantic or grammatical category | 48 |
| Conversaciones en ruta | Respond according to a concrete communicative goal | 24 |
| Detective de lectura | Select the document line supporting a question or inference | 24 |
| Radar de escucha | Listen before choosing the message's meaning | 24 |

All missions include instructions, level, topic, explanations, retry, completion and full restart. Progress and favorites use the existing authenticated private storage flow. The parser accepts the new IDs and bounds each mission's task positions; completion requires all its tasks. Existing lesson progress is preserved. No certificates or proficiency claims are awarded for completing practice.

The six listening missions reuse existing dialogue recordings with new comprehension tasks. Their 24 interventions include 21 natural recorded lines and three browser-voice lines. No new voice-generation charge was incurred. The other new dialogues are text-based interactive practice.

The original Frecuencia Muerta art remains in use. New collections and cover symbols distinguish each game mechanic. The game player loads dynamically. Mobile layouts support touch controls without dragging, and starting or changing a task focuses the board.

Validation:

- 64 automated tests passed, including content coverage, all 42 missions' correct/incorrect attempts, idempotent completion, partial/complete resets, original lesson preservation, exact repaired sentences and existing audio references.
- Final production build, TypeScript and standalone runtime preparation passed after UI focus/navigation polish.
- Local authenticated HTTP integration passed for completion and reset in all seven mechanics, with reload, favorite preservation and unrelated-lesson preservation; unauthenticated writes return 401.
- Native Brave: one correct interaction in each of the seven mechanics; one full six-pair mission, wrong-pair rejection, natural audio playback and explanations. This is not a claim that every mission was manually played end to end.
- Responsive browser review at 390 × 844: catalogue, game filter, cards and conversation controls. Screenshots are stored beside this report. No physical-phone test.
- Production SHA and post-deploy integration evidence are recorded separately after publication. Temporary QA accounts and their progress are removed after verification.
