# Wedding Speech Coach — Design Brief

## Page List

| Page | Route | Purpose |
|------|-------|---------|
| **Landing** | `/` | Hero, value prop, CTA to start wizard |
| **Wizard** | `/wizard` | Multi-step form to collect speech inputs |
| **Editor** | `/editor` | View/refine generated draft, export options |
| **Chat** (Premium) | `/coach` | Conversational refinement interface (later) |

---

## Page Details

### 1. Landing Page (`/`)

**Components:**
- Hero section with headline + subheadline
- Feature highlights (3 cards: "Guided", "AI-Powered", "Practice Ready")
- CTA button: "Start Your Speech"
- Footer with links

**States:**
- Default (static)
- Loading (if checking session for existing draft)

---

### 2. Wizard Page (`/wizard`)

**Components:**
- Progress indicator (step X of 7)
- Step container with dynamic content
- Navigation buttons (Back / Next / Generate)
- Auto-save indicator

**Wizard Steps:**

| Step | Field | Input Type |
|------|-------|------------|
| 1 | Role | Radio group (Best Man, Maid of Honor, Parent, Other) |
| 2 | Relationship | Textarea (2-3 sentences) |
| 3 | Anecdotes | Repeatable textarea (1-3 entries) with "Add Another" |
| 4 | Tone | Radio group (Heartfelt, Funny, Balanced, Formal) |
| 5 | Length | Slider or radio (1 min, 3 min, 5 min) |
| 6 | Audience | Checkbox group (Kids present, Elders present, Work colleagues) |
| 7 | Boundaries | Textarea (optional, "Topics to avoid") |

**States:**
- Empty (initial load)
- Filling (user typing)
- Validating (on Next click)
- Error (validation failed)
- Saving (auto-save in progress)
- Generating (after final step submit)

---

### 3. Editor Page (`/editor`)

**Components:**
- Draft display (read-only or editable toggle)
- Refine button bar:
  - "Make Shorter"
  - "Add Humor"
  - "More Heartfelt"
  - "Change Tone"
  - "Regenerate"
- Read-back button (TTS)
- Export bar:
  - "Copy to Clipboard"
  - "Download as Text"
  - "Download as PDF" (later)
- Word count + estimated time display

**States:**
- Loading (draft being fetched/generated)
- Idle (draft displayed)
- Refining (after refine button clicked)
- Playing (TTS active)
- Error (generation/refinement failed)

---

### 4. Chat Page (`/coach`) — Premium (Later)

**Components:**
- Chat message list
- Input bar with send button
- Quick-action chips ("Shorten", "Add joke", "More formal")
- Sidebar with current draft preview

---

## Mobile-First Responsive Layout

### Breakpoints

| Name | Width | Behavior |
|------|-------|----------|
| Mobile | < 640px | Single column, stacked components |
| Tablet | 640–1024px | Two-column where appropriate |
| Desktop | > 1024px | Max-width container, centered layout |

### Mobile Priorities

1. **Wizard:** Full-width steps, large touch targets (min 44px)
2. **Editor:** Refine buttons as horizontal scroll or dropdown
3. **TTS button:** Prominent, floating action button style
4. **Navigation:** Sticky bottom bar on mobile

### Spacing & Typography

- Base font size: 16px
- Line height: 1.5 for body text
- Spacing scale: 4px increments (4, 8, 12, 16, 24, 32, 48)
- Max content width: 720px (editor), 480px (wizard)

---

## Component Inventory

### Inputs

| Component | Usage |
|-----------|-------|
| `RadioGroup` | Role, Tone, Length selection |
| `Textarea` | Relationship, Anecdotes, Boundaries |
| `Checkbox` | Audience options |
| `Slider` | Length (alternative to radio) |
| `Button` | Primary, Secondary, Ghost variants |

### Wizard

| Component | Usage |
|-----------|-------|
| `ProgressStepper` | Shows current step, completed steps |
| `StepContainer` | Wraps each wizard step content |
| `AnecdoteRepeater` | Dynamic add/remove for anecdotes |

### Editor

| Component | Usage |
|-----------|-------|
| `DraftDisplay` | Rich text or plain text viewer |
| `RefineButton` | Action button with loading state |
| `WordCounter` | Displays word count + time estimate |
| `TTSButton` | Play/pause/stop controls |
| `ExportMenu` | Dropdown or button group for export |

### Chat (Later)

| Component | Usage |
|-----------|-------|
| `ChatBubble` | User and AI message display |
| `ChatInput` | Text input with send action |
| `QuickChip` | Shortcut action buttons |

---

## State Definitions

### Empty States

| Context | Message | Action |
|---------|---------|--------|
| No anecdotes added | "Add at least one memory to make your speech personal" | "Add Anecdote" button |
| No draft yet | "Complete the wizard to generate your speech" | "Start Wizard" link |
| Chat empty | "Start a conversation to refine your speech" | Placeholder prompt |

### Loading States

| Context | Display |
|---------|---------|
| Generating draft | Skeleton + "Crafting your speech..." message |
| Refining | Inline spinner on refine button |
| TTS loading | Pulse animation on play button |

### Error States

| Context | Message | Action |
|---------|---------|--------|
| Generation failed | "We couldn't generate your speech. Please try again." | "Retry" button |
| Network error | "Connection lost. Check your internet and retry." | "Retry" button |
| TTS unsupported | "Voice playback isn't available in this browser." | Dismiss |
| Validation error | Inline error below field | Fix and resubmit |

---

## Voice Read-Back (TTS) — MVP UX

### Implementation

- Use native `SpeechSynthesis` API (browser TTS)
- No external service required for MVP

### Controls

| Button | Action |
|--------|--------|
| ▶️ Play | Start reading from beginning |
| ⏸ Pause | Pause at current position |
| ⏹ Stop | Stop and reset to beginning |

### Behavior

- Highlight current sentence during playback (nice-to-have)
- Default to system voice; allow voice selection later
- Graceful fallback if `speechSynthesis` unavailable

### Accessibility

- Button labels for screen readers
- Keyboard shortcuts (Space = play/pause)
- Visual indicator when speaking

---

## Design Tokens (Suggested)

```css
/* Colors */
--color-primary: #6366f1;       /* Indigo */
--color-primary-hover: #4f46e5;
--color-secondary: #f472b6;     /* Pink accent */
--color-background: #fafafa;
--color-surface: #ffffff;
--color-text: #1f2937;
--color-text-muted: #6b7280;
--color-error: #ef4444;
--color-success: #10b981;

/* Spacing */
--space-xs: 4px;
--space-sm: 8px;
--space-md: 16px;
--space-lg: 24px;
--space-xl: 32px;

/* Radii */
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 16px;

/* Shadows */
--shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
--shadow-md: 0 4px 6px rgba(0,0,0,0.1);
```

---

## Open Design Questions

1. Should the wizard use animated transitions between steps?
2. Is a dark mode required for MVP?
3. Should the editor support rich text formatting (bold, italic)?
