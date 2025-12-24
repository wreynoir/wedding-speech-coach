# Wedding Speech Coach — Test Plan

**Version:** 1.0.0
**Last Updated:** 2025-12-23
**Product:** Wedding Speech Coach MVP

---

## Table of Contents

1. [Setup Instructions](#setup-instructions)
2. [Contract Verification](#contract-verification)
3. [Automated Test Results](#automated-test-results)
4. [Manual Test Cases](#manual-test-cases)
5. [Bug List](#bug-list)
6. [Known Limitations](#known-limitations)

---

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- npm or pnpm package manager
- Modern browser (Chrome, Firefox, Safari, Edge)

### Environment Setup

1. **Clone and Install**
   ```bash
   cd "/Users/wreyn/Desktop/Speech App"
   npm install
   ```

2. **Environment Variables**
   ```bash
   cp .env.example .env.local
   # Optional: Add OPENAI_API_KEY if testing with real LLM
   # If not provided, app falls back to deterministic templates
   ```

3. **Generate API Types**
   ```bash
   npm run gen:api
   ```

4. **Run Development Server**
   ```bash
   npm run dev
   # Server starts at http://localhost:3000
   ```

### Baseline Checks

Run these commands to verify system health:

```bash
npm run gen:api   # ✅ PASSED - Types generated successfully
npm run lint      # ✅ PASSED - No ESLint errors
npm run test      # ✅ PASSED - 19/19 tests passing
npm run build     # ✅ PASSED - Production build successful
```

**All baseline checks passed on 2025-12-23.**

---

## Contract Verification

### OpenAPI Contract Location
- **File:** `contract/openapi.yaml`
- **Version:** OpenAPI 3.1.0
- **Base URL:** `/api/v1`

### Endpoints Defined

| Endpoint | Method | Operation ID | Status |
|----------|--------|--------------|--------|
| `/drafts/generate` | POST | `generateDraft` | ✅ Implemented |
| `/drafts/refine` | POST | `refineDraft` | ✅ Implemented |

### Frontend-Backend Alignment

#### ✅ API Client Configuration
- **File:** `lib/api/client.ts`
- **Base URL:** `/api/v1` (correct)
- **Type Safety:** Uses generated types from `lib/api/schema.ts`

#### ✅ Frontend API Calls

**Wizard Page** (`app/wizard/page.tsx:146`):
```typescript
api.POST('/drafts/generate', { body: payload })
```
- ✅ Resolves to `/api/v1/drafts/generate`
- ✅ Request body matches `GenerateDraftRequest` schema
- ✅ Response matches `DraftResponse` schema

**Editor Page** (`app/editor/page.tsx:52`):
```typescript
api.POST('/drafts/refine', { body: { ... } })
```
- ✅ Resolves to `/api/v1/drafts/refine`
- ✅ Request body matches `RefineDraftRequest` schema
- ✅ Response matches `DraftResponse` schema

#### ✅ Backend Route Structure

```
app/api/v1/drafts/
  ├── generate/route.ts  → POST /api/v1/drafts/generate
  └── refine/route.ts    → POST /api/v1/drafts/refine
```

### Schema Compliance

#### GenerateDraftRequest
| Field | Type | Required | Frontend | Backend | Contract |
|-------|------|----------|----------|---------|----------|
| `role` | `SpeakerRole` | ✅ | ✅ | ✅ | ✅ |
| `relationship` | `string` (10-1000) | ✅ | ✅ | ✅ | ✅ |
| `anecdotes` | `string[]` (0-5) | ❌ | ✅ | ✅ | ✅ |
| `tone` | `ToneType` | ✅ | ✅ | ✅ | ✅ |
| `lengthMinutes` | `integer` (1-10) | ✅ | ✅ | ✅ | ✅ |
| `audience` | `AudienceType[]` | ❌ | ✅ | ✅ | ✅ |
| `boundaries` | `string` (max 500) | ❌ | ✅ | ✅ | ✅ |

#### RefineDraftRequest
| Field | Type | Required | Frontend | Backend | Contract |
|-------|------|----------|----------|---------|----------|
| `draftId` | `string` | ❌ | ✅ | ✅ | ✅ |
| `currentContent` | `string` (1-10000) | ✅ | ✅ | ✅ | ✅ |
| `action` | `RefineAction` | ✅ | ✅ | ✅ | ✅ |
| `instructions` | `string` (max 500) | ❌ | ✅ | ✅ | ✅ |

#### DraftResponse
| Field | Type | Frontend | Backend | Contract |
|-------|------|----------|---------|----------|
| `draftId` | `string` | ✅ | ✅ | ✅ |
| `content` | `string` | ✅ | ✅ | ✅ |
| `wordCount` | `integer` | ✅ | ✅ | ✅ |
| `estimatedMinutes` | `number` | ✅ | ✅ | ✅ |
| `createdAt` | `date-time` | ✅ | ✅ | ✅ |

**Result:** ✅ All schemas match exactly across FE, BE, and contract.

---

## Automated Test Results

### Test Suite Execution
```
Test Files:  2 passed (2)
Tests:       19 passed (19)
Duration:    418ms
```

### Coverage by Endpoint

#### POST /api/v1/drafts/generate (`tests/generate.test.ts`)
- ✅ **9 tests passing**
  - Happy path with valid input
  - Minimal required fields
  - Deterministic output verification
  - Invalid JSON handling (400)
  - Missing required fields (422)
  - Invalid role enum (422)
  - Invalid tone enum (422)
  - Relationship too short (422)
  - lengthMinutes out of range (422)

#### POST /api/v1/drafts/refine (`tests/refine.test.ts`)
- ✅ **10 tests passing**
  - Valid refinement actions (7 actions tested)
  - Deterministic output verification
  - Invalid JSON handling (400)
  - Missing currentContent (422)
  - Missing action (422)
  - Invalid action enum (422)
  - Empty currentContent (422)

### Test Quality Assessment
- ✅ Contract-compliant error codes verified
- ✅ Required vs optional fields tested
- ✅ Enum validation tested
- ✅ String length constraints tested
- ✅ Deterministic behavior verified (important for template fallback)
- ❌ **Missing:** Integration tests with real HTTP server
- ❌ **Missing:** UI component tests
- ❌ **Missing:** E2E tests with browser automation

---

## Manual Test Cases

### TC-001: Landing Page Load
**Objective:** Verify landing page renders correctly
**Priority:** High

**Steps:**
1. Navigate to `http://localhost:3000`
2. Verify hero section displays
3. Check for "Start Your Speech" CTA button
4. Verify features section (3 cards)
5. Check footer renders

**Expected Results:**
- ✅ Page loads without console errors
- ✅ Header shows "🎙️ Speech Coach"
- ✅ CTA button is visible and clickable
- ✅ Features: "Guided Experience", "AI Implementation", "Practice Ready"
- ✅ Mobile responsive (test at 375px, 768px, 1024px)

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-002: Wizard Flow - Complete Happy Path
**Objective:** Complete full wizard with valid inputs
**Priority:** Critical

**Steps:**

**Step 1: Role Selection**
1. Click "Start Your Speech"
2. Verify redirect to `/wizard`
3. Select "Best Man"
4. Click "Next"

**Expected:** Progress bar shows 1/7, no errors

**Step 2: Relationship**
1. Enter: "I've been best friends with Tom since college. We met freshman year in the dorms."
2. Click "Next"

**Expected:** Progress bar shows 2/7, text saved

**Step 3: Anecdotes**
1. Enter first memory: "The time he got lost in Barcelona and ended up at a flamenco show"
2. Click "+ Add Another Memory"
3. Enter second memory: "How he practiced proposing in front of my dog for weeks"
4. Click "Next"

**Expected:** Progress bar shows 3/7, both anecdotes saved

**Step 4: Tone**
1. Select "Balanced"
2. Click "Next"

**Expected:** Progress bar shows 4/7, selection highlighted

**Step 5: Length**
1. Drag slider to 3 minutes
2. Verify display shows "3 minutes" and "Approx. 450 words"
3. Click "Next"

**Expected:** Progress bar shows 5/7, calculation correct

**Step 6: Audience**
1. Check "Elders / Grandparents Present"
2. Check "Kids Present"
3. Click "Next"

**Expected:** Progress bar shows 6/7, checkboxes selected

**Step 7: Boundaries**
1. Enter: "Don't mention the Vegas trip or his ex-girlfriend"
2. Click "Generate Draft"

**Expected:**
- Loading spinner appears
- After 1-10 seconds, redirects to `/editor`
- Draft appears in editor
- Word count displayed
- All refinement buttons visible

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-003: Wizard Validation Errors
**Objective:** Test client-side validation
**Priority:** High

**Test Cases:**

**TC-003a: Empty Relationship**
1. Proceed to Step 2
2. Leave relationship field empty
3. Click "Next"

**Expected:** Error message "Please add at least 10 characters"

**TC-003b: No Anecdotes**
1. Proceed to Step 3
2. Leave default empty anecdote
3. Click "Next"

**Expected:** Error message "Please add at least one anecdote"

**TC-003c: Relationship Too Short**
1. Enter "Friends" (7 chars)
2. Click "Next"

**Expected:** Error message about minimum length

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-004: LocalStorage Persistence
**Objective:** Verify wizard state persists across page refreshes
**Priority:** Medium

**Steps:**
1. Complete wizard Steps 1-3
2. Note current step number
3. Refresh the page (F5)
4. Verify wizard resumes at same step
5. Verify entered data is still present

**Expected:**
- Progress bar shows correct step
- All previously entered data is retained
- localStorage key `wedding-speech-wizard` exists

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-005: Draft Generation with Template Fallback
**Objective:** Test generation without OpenAI API key
**Priority:** High

**Prerequisites:** Ensure `OPENAI_API_KEY` is NOT set in `.env.local`

**Steps:**
1. Complete wizard with valid inputs
2. Click "Generate Draft"
3. Wait for generation

**Expected:**
- ✅ Draft generates successfully (using templates)
- ✅ Draft contains role-specific opening
- ✅ Draft includes provided relationship text
- ✅ Draft includes anecdotes
- ✅ Draft matches selected tone
- ✅ Word count approximately matches target (±20%)
- ✅ `estimatedMinutes` calculated correctly (wordCount / 150)

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-006: Draft Generation with OpenAI
**Objective:** Test generation with real LLM
**Priority:** Medium

**Prerequisites:** Set valid `OPENAI_API_KEY` in `.env.local`

**Steps:**
1. Complete wizard with valid inputs
2. Click "Generate Draft"
3. Wait for generation (may take 5-10 seconds)

**Expected:**
- ✅ Draft generates successfully
- ✅ Content is more natural than template version
- ✅ All contract fields present in response
- ✅ No inappropriate content
- ✅ Boundaries respected (if specified)

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-007: Refinement Actions
**Objective:** Test all refinement actions in editor
**Priority:** High

**Steps for Each Action:**

**TC-007a: Make Shorter**
1. Navigate to editor with generated draft
2. Note original word count
3. Click "✂️ Make Shorter"
4. Wait for refinement

**Expected:**
- ✅ Word count decreases
- ✅ Core message retained
- ✅ Loading spinner shown during request

**TC-007b: Add Humor**
1. Click "😂 Add Humor"
2. Wait for refinement

**Expected:**
- ✅ Draft updated with humorous elements
- ✅ Content still appropriate for wedding

**TC-007c: More Heartfelt**
1. Click "❤️ More Heartfelt"
2. Wait for refinement

**Expected:**
- ✅ Tone becomes more emotional/sincere
- ✅ Content updated

**TC-007d: Regenerate All**
1. Click "🔄 Regenerate All"
2. Wait for regeneration

**Expected:**
- ✅ Entirely new draft created
- ✅ Maintains same general theme
- ✅ Different wording/structure

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-008: Text-to-Speech (TTS)
**Objective:** Test speech read-back functionality
**Priority:** Medium

**Prerequisites:** Modern browser with Web Speech API support

**Steps:**
1. Navigate to editor with draft
2. Click "▶️ Read Aloud"
3. Wait for speech to start
4. During playback, click "Stop Reading"

**Expected:**
- ✅ Browser TTS begins reading draft
- ✅ Button changes to "Stop Reading" (red)
- ✅ Speech stops when clicked
- ✅ No errors in console

**Browser Support:**
- ✅ Chrome/Edge (supported)
- ✅ Safari (supported)
- ⚠️ Firefox (limited support)

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-009: Export Functionality
**Objective:** Test copy to clipboard
**Priority:** High

**Steps:**
1. Navigate to editor with draft
2. Click "Copy Text" button in header
3. Paste into text editor (Cmd+V / Ctrl+V)

**Expected:**
- ✅ Alert shows "Copied to clipboard!"
- ✅ Draft text is copied correctly
- ✅ Formatting preserved (paragraphs)

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-010: Manual Content Editing
**Objective:** Test direct editing of draft
**Priority:** Medium

**Steps:**
1. Navigate to editor
2. Click in the draft textarea
3. Edit text manually (add/remove words)
4. Note word count updates
5. Click a refinement button

**Expected:**
- ✅ Text is editable
- ✅ Word count updates in real-time
- ✅ Refinement uses manually edited content (not original)
- ✅ Manual edits not lost after refinement

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-011: Error Handling - Network Failure
**Objective:** Simulate API failure
**Priority:** High

**Steps:**
1. Open browser DevTools → Network tab
2. Set throttling to "Offline"
3. Complete wizard and click "Generate Draft"

**Expected:**
- ✅ Error message displayed to user
- ✅ No blank screen / crash
- ✅ User can retry after reconnecting

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-012: Error Handling - Server Validation Error
**Objective:** Test backend validation
**Priority:** Medium

**Steps:**
1. Use browser DevTools to intercept request
2. Modify request body to send invalid `role: "invalid"`
3. Submit wizard

**Expected:**
- ✅ Backend returns 422 status
- ✅ Error message shows validation details
- ✅ User prompted to fix input

**Note:** This requires manual interception or Postman testing.

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-013: Mobile Responsiveness
**Objective:** Test UI on mobile viewports
**Priority:** High

**Viewports to Test:**
- 375x667 (iPhone SE)
- 390x844 (iPhone 12/13/14)
- 768x1024 (iPad)

**Steps for Each Viewport:**
1. Navigate to landing page
2. Complete wizard flow
3. Use editor and refinement tools
4. Test TTS button

**Expected:**
- ✅ All text is readable (no overflow)
- ✅ Buttons have min 44px touch target
- ✅ Wizard steps are full-width
- ✅ Refinement buttons are scrollable or stacked
- ✅ No horizontal scroll

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-014: Resume Draft Flow
**Objective:** Test "Resume Draft" button on landing page
**Priority:** Medium

**Steps:**
1. Complete wizard to Step 5
2. Navigate back to landing page (`/`)
3. Verify "Resume Draft" button appears
4. Click "Resume Draft"

**Expected:**
- ✅ Button appears when `currentStep > 1` in localStorage
- ✅ Clicking resumes wizard at correct step
- ✅ Previously entered data is retained

**Actual Results:** [TO BE TESTED BY QA]

---

### TC-015: Data Privacy - LocalStorage Cleanup
**Objective:** Verify data doesn't persist indefinitely
**Priority:** Low

**Steps:**
1. Complete full wizard and generate draft
2. Open DevTools → Application → LocalStorage
3. Verify keys: `wedding-speech-wizard` and `wedding-speech-draft`
4. Clear browser data / localStorage
5. Return to app

**Expected:**
- ✅ Data stored only in browser
- ✅ No server-side persistence (MVP scope)
- ✅ Clearing localStorage resets app state

**Note:** In production, consider data expiration strategy.

**Actual Results:** [TO BE TESTED BY QA]

---

## Bug List

### 🔴 Critical Bugs

**None identified in code review.**

---

### 🟡 High Priority Issues

#### BUG-001: Unused State Variable in Editor
**File:** `app/editor/page.tsx:19-20`
**Severity:** Medium
**Type:** Code Quality

**Description:**
```typescript
const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);
```
State variable `utterance` is declared but not used (eslint-disable comment present).

**Steps to Reproduce:**
1. Review `app/editor/page.tsx`
2. Search for usages of `utterance` variable
3. Note it's only set, never read

**Expected Behavior:**
- Either use the variable for TTS control, or remove it entirely

**Suggested Fix:**
```typescript
// Option 1: Remove if not needed
// Delete lines 19-20 and remove eslint-disable comment

// Option 2: Use for pause/resume functionality
const pauseSpeaking = () => {
  window.speechSynthesis.pause();
};

const resumeSpeaking = () => {
  window.speechSynthesis.resume();
};
```

**Impact:** No functional impact, but affects code maintainability.

---

#### BUG-002: Alert Dialogs Instead of Toast Notifications
**Files:** `app/editor/page.tsx:62`, `app/editor/page.tsx:74`, `app/editor/page.tsx:82`
**Severity:** Medium
**Type:** UX

**Description:**
Editor uses browser `alert()` dialogs for user feedback, which:
- Block UI thread
- Look unprofessional
- Can't be styled

**Steps to Reproduce:**
1. Navigate to editor
2. Click "Copy Text" → Shows `alert("Copied to clipboard!")`
3. Trigger refinement error → Shows `alert("Failed to refine...")`

**Expected Behavior:**
- Use toast notifications (e.g., Sonner, React Hot Toast)
- Non-blocking, dismissible, styled

**Suggested Fix:**
```bash
npm install sonner
```

```typescript
import { toast } from 'sonner';

// Replace alert() with:
toast.success("Copied to clipboard!");
toast.error("Failed to refine: " + errorMessage);
```

**Impact:** User experience suffers from outdated UI patterns.

---

#### BUG-003: Hardcoded Fallback Anecdote
**File:** `app/wizard/page.tsx:143`
**Severity:** Low
**Type:** UX / Logic

**Description:**
When user clears all anecdotes, the code silently adds a fallback:
```typescript
anecdotes: cleanAnecdotes.length > 0 ? cleanAnecdotes : ["General well wishes"]
```

This happens without user knowledge and may produce unexpected draft content.

**Steps to Reproduce:**
1. Add anecdotes in Step 3
2. Delete all anecdotes (leave empty)
3. Complete wizard
4. Check generated draft

**Expected Behavior:**
- Option A: Prevent submission if no anecdotes (validate in Step 3)
- Option B: Show warning message before adding fallback
- Option C: Generate draft without anecdotes (adjust template logic)

**Suggested Fix:**
```typescript
// Option B - Inform user:
if (cleanAnecdotes.length === 0) {
  const confirmed = window.confirm(
    "No memories were added. We'll create a general speech. Continue?"
  );
  if (!confirmed) return;
}
```

**Impact:** User may receive unexpected content in draft.

---

### 🟢 Low Priority Issues

#### BUG-004: Misleading Comment in API Client
**File:** `lib/api/client.ts:9`
**Severity:** Low
**Type:** Documentation

**Description:**
Comment example shows incorrect usage:
```typescript
// Current comment:
const { data, error } = await api.POST('/api/v1/drafts/generate', { body: {...} });

// Should be:
const { data, error } = await api.POST('/drafts/generate', { body: {...} });
```

Since `baseUrl` is set to `/api/v1`, the path should not include it.

**Suggested Fix:**
```typescript
/**
 * Usage:
 *   import { api } from '@/lib/api/client';
 *   const { data, error } = await api.POST('/drafts/generate', { body: {...} });
 */
```

**Impact:** May confuse developers reading the code.

---

#### BUG-005: Template Boundaries Comment is Misleading
**File:** `lib/server/templates.ts:102-105`
**Severity:** Low
**Type:** Documentation

**Description:**
```typescript
if (boundaries) {
    // In template mode, we simply don't include problematic content
    // The template is designed to be safe by default
}
```

Comment suggests boundaries are respected, but the code does nothing with the variable.

**Suggested Fix:**
Either:
1. Remove the empty if block
2. Add actual boundary handling logic
3. Update comment to be truthful:
```typescript
// Template mode: boundaries parameter is acknowledged but not actively enforced.
// Templates use safe, generic content by default.
```

**Impact:** Misleading documentation.

---

#### BUG-006: Magic Numbers Not Extracted to Constants
**Files:** Multiple
**Severity:** Low
**Type:** Code Quality

**Description:**
Magic number `150` (words per minute) appears in:
- `app/wizard/page.tsx:302` - UI display
- `lib/server/llm.ts:101` - LLM prompt
- `lib/server/utils.ts:41` - Calculation

**Suggested Fix:**
```typescript
// lib/constants.ts
export const WORDS_PER_MINUTE = 150;

// Import and use in all files
import { WORDS_PER_MINUTE } from '@/lib/constants';
```

**Impact:** Harder to update globally if assumption changes.

---

#### BUG-007: Potential localStorage Size Limit
**File:** `app/wizard/page.tsx:82`
**Severity:** Low
**Type:** Edge Case

**Description:**
LocalStorage has 5-10MB limit. Very long speeches (10 min @ 1500 words) plus wizard data could approach limits.

**Steps to Reproduce:**
1. Set length to 10 minutes
2. Add 5 anecdotes with 2000 chars each
3. Generate draft
4. Check localStorage size

**Expected Behavior:**
- Add error handling for `QuotaExceededError`
- Consider using IndexedDB for large data

**Suggested Fix:**
```typescript
try {
  localStorage.setItem('wedding-speech-draft', JSON.stringify(data));
} catch (e) {
  if (e instanceof DOMException && e.code === 22) {
    // QuotaExceededError
    console.error('Storage quota exceeded');
    // Fallback: session-only storage or IndexedDB
  }
}
```

**Impact:** Edge case, unlikely in MVP usage.

---

#### BUG-008: Word Count Logic Doesn't Handle Edge Cases
**File:** `lib/server/utils.ts:28-34`
**Severity:** Low
**Type:** Logic

**Description:**
```typescript
export function countWords(text: string): number {
    return text
        .trim()
        .split(/\s+/)
        .filter(word => word.length > 0)
        .length;
}
```

Issues:
- Doesn't handle punctuation-only tokens (`"Hello, world!"` → counts `,` as word)
- Doesn't handle contractions correctly

**Suggested Fix:**
```typescript
export function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(word => /[a-zA-Z0-9]/.test(word)) // Contains alphanumeric
    .length;
}
```

**Impact:** Word count may be slightly inaccurate.

---

#### BUG-009: Resume Draft Detection is Fragile
**File:** `app/page.tsx:17-18`
**Severity:** Low
**Type:** Logic

**Description:**
```typescript
if (parsed.currentStep > 1) {
    setHasDraft(true);
}
```

Only checks `currentStep`, doesn't validate data integrity.

**Suggested Fix:**
```typescript
if (
  parsed.currentStep > 1 &&
  parsed.formData &&
  typeof parsed.formData === 'object'
) {
  setHasDraft(true);
}
```

**Impact:** Could show "Resume Draft" button with corrupted data.

---

### ⚪ Nice-to-Have Improvements (Not Bugs)

#### ENHANCEMENT-001: Add Accessibility Labels
**Files:** Multiple UI components
**Severity:** Low
**Type:** A11y

**Description:**
Missing ARIA labels on form controls, especially in wizard steps.

**Suggested Fix:**
```typescript
<textarea
  aria-label="Describe your relationship to the couple"
  aria-describedby={error ? "relationship-error" : undefined}
  // ... other props
/>
{error && <span id="relationship-error" className="text-sm text-red-500">{error}</span>}
```

---

#### ENHANCEMENT-002: Add Pre-commit Hooks
**Description:** No Husky or lint-staged configuration to enforce code quality.

**Suggested Fix:**
```bash
npm install --save-dev husky lint-staged
npx husky init
```

---

## Known Limitations

### MVP Scope Limitations

These are intentional limitations per the PRD, not bugs:

1. **No User Accounts**
   - All data stored client-side only
   - No login/signup functionality
   - No draft history

2. **No Server-Side Draft Persistence**
   - Backend doesn't store drafts
   - `draftId` in responses is not tracked server-side
   - Refreshing browser loses draft unless in localStorage

3. **No PDF Export**
   - Only "Copy to Clipboard" available
   - PDF export marked as "Later Scope" in PRD

4. **No Conversational Coach Mode**
   - Only wizard mode implemented
   - Chat interface is premium feature (later)

5. **No Multi-Language Support**
   - English only in MVP

6. **No Analytics**
   - No tracking of usage, popular tones, etc.

7. **Template Fallback Limitations**
   - When no OpenAI key is set, outputs are deterministic
   - Less natural language than AI-generated
   - Boundaries parameter is not actively enforced in templates

### Technical Limitations

1. **TTS Browser Support**
   - Requires Web Speech API
   - Limited voice selection in MVP
   - No highlighting of current sentence
   - Firefox has limited support

2. **LocalStorage Constraints**
   - 5-10MB limit per domain
   - No cross-device sync
   - Cleared when user clears browser data

3. **No Rate Limiting**
   - API endpoints can be called repeatedly
   - Could be abused without auth

4. **No CSRF Protection**
   - Stateless API, no session tokens
   - Safe for now (no destructive operations), but consider for future

5. **No Input Sanitization for Prompt Injection**
   - User inputs are passed directly to LLM prompts
   - Potential for prompt injection attacks
   - Mitigation: OpenAI has built-in safety, but consider additional validation

### Browser Compatibility

**Fully Supported:**
- Chrome 90+
- Edge 90+
- Safari 14+

**Partial Support:**
- Firefox 88+ (TTS may have limited voices)

**Not Supported:**
- IE11 (not compatible with Next.js 15)

---

## Test Execution Checklist

### Pre-Test Setup
- [ ] `npm install` completed
- [ ] `.env.local` configured (with/without OpenAI key)
- [ ] `npm run dev` running at localhost:3000
- [ ] Browser DevTools open (Console + Network tabs)
- [ ] Mobile viewport emulator enabled for responsive tests

### Automated Tests
- [x] `npm run gen:api` - PASSED
- [x] `npm run lint` - PASSED (with warnings about Next.js 16 deprecation)
- [x] `npm run test` - PASSED (19/19 tests)
- [x] `npm run build` - PASSED

### Manual Test Execution
- [ ] TC-001: Landing page load
- [ ] TC-002: Wizard flow (happy path)
- [ ] TC-003: Wizard validation errors
- [ ] TC-004: LocalStorage persistence
- [ ] TC-005: Draft generation (template fallback)
- [ ] TC-006: Draft generation (OpenAI)
- [ ] TC-007a-d: Refinement actions
- [ ] TC-008: Text-to-speech
- [ ] TC-009: Copy to clipboard
- [ ] TC-010: Manual content editing
- [ ] TC-011: Network failure handling
- [ ] TC-012: Server validation error
- [ ] TC-013: Mobile responsiveness (3 viewports)
- [ ] TC-014: Resume draft flow
- [ ] TC-015: LocalStorage cleanup

### Contract Verification
- [x] OpenAPI schema validated
- [x] Frontend paths match contract
- [x] Backend paths match contract
- [x] Request schemas match
- [x] Response schemas match
- [x] Error codes match contract

---

## Test Sign-Off

### Automated Test Results
- **Status:** ✅ PASSED
- **Date:** 2025-12-23
- **Test Coverage:** 19/19 passing
- **Build Status:** Production build successful

### Contract Compliance
- **Status:** ✅ VERIFIED
- **Date:** 2025-12-23
- **Findings:** No mismatches between contract and implementation

### Manual Testing
- **Status:** ⏳ PENDING
- **Date:** [To be completed by QA team]
- **Tester:** [Name]
- **Environment:** [Browser/OS]

### Bug Summary
- **Critical:** 0
- **High:** 3 (BUG-001, BUG-002, BUG-003)
- **Medium:** 0
- **Low:** 6 (BUG-004 through BUG-009)

### Recommendation
✅ **READY FOR QA MANUAL TESTING** with the following notes:
- All automated checks pass
- No contract mismatches found
- High-priority bugs are cosmetic/UX issues, not blockers
- MVP scope limitations are documented and expected

---

## Appendix A: Testing Tools

### Recommended Tools for Manual Testing

1. **Browser DevTools**
   - Chrome DevTools (Lighthouse, Network, Performance)
   - Firefox Developer Tools
   - Safari Web Inspector

2. **API Testing**
   - Postman or Insomnia (for direct API testing)
   - curl commands for quick checks

3. **Accessibility Testing**
   - axe DevTools Chrome Extension
   - WAVE Browser Extension
   - Keyboard navigation (Tab, Enter, Esc)

4. **Mobile Testing**
   - BrowserStack (cross-device testing)
   - Chrome DevTools Device Mode
   - Physical devices (iPhone, iPad, Android)

5. **Performance Testing**
   - Lighthouse CI
   - WebPageTest
   - Chrome User Experience Report

---

## Appendix B: Sample Test Data

### Valid Wizard Input (Happy Path)
```json
{
  "role": "best_man",
  "relationship": "Tom and I have been best friends since college. We met in freshman year during orientation week and have been inseparable ever since.",
  "anecdotes": [
    "The time Tom got lost in Barcelona during our backpacking trip and ended up at a flamenco show. He loved it so much he learned to dance.",
    "When Tom practiced proposing to Sarah in front of my dog for three weeks straight. Max was a very patient audience."
  ],
  "tone": "balanced",
  "lengthMinutes": 3,
  "audience": ["elders_present", "kids_present"],
  "boundaries": "Don't mention the Vegas trip or his ex-girlfriend Jessica"
}
```

### Edge Case: Minimal Input
```json
{
  "role": "parent",
  "relationship": "I am the father of the bride. I've watched her grow into an amazing woman.",
  "tone": "heartfelt",
  "lengthMinutes": 1
}
```

### Edge Case: Maximum Input
```json
{
  "role": "other",
  "relationship": "[1000 character string]",
  "anecdotes": [
    "[2000 char anecdote 1]",
    "[2000 char anecdote 2]",
    "[2000 char anecdote 3]",
    "[2000 char anecdote 4]",
    "[2000 char anecdote 5]"
  ],
  "tone": "formal",
  "lengthMinutes": 10,
  "audience": ["kids_present", "elders_present", "work_colleagues"],
  "boundaries": "[500 character boundary string]"
}
```

---

**End of Test Plan**
