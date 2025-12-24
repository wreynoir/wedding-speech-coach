# Wedding Speech Coach — Product Requirements Document

## Product Overview

**Wedding Speech Coach** is a web application that helps users write and refine heartfelt, personalized wedding speeches. Whether you're a best man, maid of honor, parent, or close friend, the app guides you through crafting a memorable toast—even if you've never written one before.

The product offers two modes:
1. **Text Wizard (MVP)** — A guided, step-by-step questionnaire that collects key details and generates a polished draft.
2. **Conversational Coach (Premium)** — An AI chat experience that iteratively refines your speech through natural dialogue.

---

## Target Users

| Persona | Description |
|---------|-------------|
| **First-Time Speaker** | Someone who has never written a speech and feels anxious or stuck. |
| **Time-Strapped Planner** | A busy professional who wants a quality speech without hours of effort. |
| **Perfectionist** | Someone who already has ideas but needs help structuring and polishing. |

### Jobs-to-Be-Done

1. **Capture meaningful content** — Collect anecdotes, emotions, and context unique to the couple.
2. **Structure the speech** — Organize raw ideas into a coherent narrative arc.
3. **Match the right tone** — Balance humor, sentiment, and formality for the audience.
4. **Refine until confident** — Iterate on wording, length, and delivery feel.
5. **Practice delivery** — Hear the speech read aloud to rehearse timing.

---

## Two Modes

### Mode A: Text Wizard (MVP)

A linear, form-based flow that:
1. Asks structured questions (role, anecdotes, tone, etc.).
2. Generates an initial draft via AI.
3. Allows refinement through targeted "refine" actions (shorten, add humor, change tone).
4. Exports as text, PDF, or copies to clipboard.

### Mode B: Conversational Coach (Premium / Later)

An open-ended chat interface where users can:
- Paste an existing draft or start from scratch.
- Ask the AI to expand sections, suggest jokes, or adjust phrasing.
- Receive proactive suggestions ("This section feels long—want me to trim it?").
- Switch between freeform chat and quick-refine buttons.

---

## Core User Flows

### Happy Path (Text Wizard)

```
1. Land on homepage → Click "Start Your Speech"
2. Select role (Best Man, Maid of Honor, Parent, Other)
3. Describe relationship to the couple (free text)
4. Add 1-3 anecdotes (guided prompts)
5. Choose tone (Heartfelt, Funny, Balanced, Formal)
6. Set target length (1 min, 3 min, 5 min)
7. Note any boundaries ("Don't mention the ex")
8. Review summary → Click "Generate Draft"
9. View draft in editor
10. Optionally refine (shorten, add humor, soften ending)
11. Preview with TTS read-back
12. Export or copy final speech
```

### Edge Cases

| Scenario | Handling |
|----------|----------|
| User leaves mid-wizard | Auto-save progress; resume button on return |
| No anecdotes provided | Prompt with examples; allow skipping with warning |
| AI returns inappropriate content | Show error, allow regeneration; log incident |
| TTS unavailable | Graceful fallback to "TTS not supported" message |
| Network failure during generation | Retry button; offline indicator |

---

## Data We Collect

All data is collected to personalize the speech draft:

| Field | Purpose |
|-------|---------|
| **Role** | Determines typical speech structure (best man vs. parent) |
| **Relationship** | Adds personal context for AI to reference |
| **Anecdotes** | Core story material for the speech |
| **Tone** | Guides humor/sentiment balance |
| **Length** | Sets word count target (~150 words/min) |
| **Audience** | Adjusts formality (e.g., "grandparents present") |
| **Boundaries** | Exclusion list to avoid sensitive topics |

> [!NOTE]
> MVP stores data in-session only. Persistent storage is a later feature.

---

## Scope

### MVP Scope

- [x] Text Wizard flow (7 steps)
- [x] Single AI draft generation endpoint (`POST /drafts/generate`)
- [x] Refinement endpoint (`POST /drafts/refine`)
- [x] Basic editor with copy/export
- [x] Browser TTS read-back
- [x] Mobile-responsive design
- [x] Error handling for AI failures

### Later Scope

- [ ] Conversational Coach mode
- [ ] User accounts and saved drafts
- [ ] PDF export with styling
- [ ] Multi-language support
- [ ] Template library (`GET /templates`)
- [ ] Analytics dashboard

---

## Acceptance Criteria

### Wizard Flow
- [ ] User can complete wizard in under 5 minutes
- [ ] All 7 data fields are collected
- [ ] Progress is auto-saved to session storage

### Draft Generation
- [ ] AI returns draft within 10 seconds
- [ ] Draft respects selected tone and length
- [ ] Boundaries are honored (no forbidden topics appear)

### Refinement
- [ ] User can apply at least 3 refinement types (shorten, humor, tone shift)
- [ ] Each refinement returns updated draft within 5 seconds

### Export & Read-back
- [ ] User can copy speech to clipboard
- [ ] Browser TTS plays the speech aloud (where supported)
- [ ] "TTS unavailable" message shown on unsupported browsers

### Error Handling
- [ ] Network errors show retry button
- [ ] AI content errors allow regeneration
- [ ] Form validation prevents empty submissions

---

## Open Questions

1. Should anonymous users have a draft limit per session?
2. What AI model(s) will power generation (OpenAI, Anthropic, etc.)?
3. Should we include a "Practice Mode" with timing prompts in MVP?
