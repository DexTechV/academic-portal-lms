# ANTIGRAVITY SKILLS & AI CONFIGURATION GUIDE
**How to Supercharge Your AI Coding Assistant for the Miss Mariam Salem Academy Project**
**Author:** Dani Isaac | **Date:** 2026-07-16

---

## WHAT YOU WILL LEARN

1. What "Skills" are and why they save 70% of your API credits
2. How to install pre-built premium skills (scroll animations, 3D effects, database design)
3. How to build **CUSTOM skills** specifically for the Miss Mariam Academy project
4. How to configure **Cursor** (the best AI IDE) with project-specific rules
5. How to feed the AI **top-tier global websites** so your output never looks "AI-generated"
6. The exact files and prompts to paste into your editor

---

## PART 1: UNDERSTANDING SKILLS

### What Are Skills?

In modern AI coding tools (Google Antigravity, Cursor, Cline, Windsurf, Claude Code), a **"Skill"** is a reusable instruction package that teaches the AI a specific capability.

Think of it like hiring a specialist:
- Without skills: You ask a general contractor to "build a house." They waste time figuring out basics.
- With skills: You hand them a blueprint that says "Use reinforced concrete, follow these electrical codes, paint exterior in Sherwin-Williams SW 7005." They build faster and better.

**Skills save API credits because:**
- The AI doesn't "re-learn" your design system every prompt
- You don't repeat "use purple and gold" 500 times
- Complex animation logic is pre-loaded, not regenerated from scratch

### Real Example: The Scroll-Experience Skill

A popular skill is `scroll-experience` from the `antigravity-awesome-skills` repository. It pre-trains the AI on:
- GSAP ScrollTrigger patterns
- Parallax storytelling techniques
- Sticky section implementations
- Scroll snapping
- Performance optimization for scroll animations

Instead of you explaining scroll logic in 20 prompts, you install the skill once and say: *"Apply scroll-experience to the marketing section."*

---

## PART 2: PRE-BUILT SKILLS TO INSTALL

### For Google Antigravity (If You Have Access)

Install these skills via terminal:

```bash
# 1. Scroll Experience (for the stacked page effect)
npx skills add https://github.com/sickn33/antigravity-awesome-skills --skill scroll-experience

# 2. Canvas Physics (for the floating letters animation)
npx skills add https://github.com/davidpelayo/antigravity-animation --skill canvas-physics

# 3. Supabase Fullstack (for database + auth patterns)
npx skills add https://github.com/sickn33/antigravity-awesome-skills --skill supabase-fullstack

# 4. PWA Builder (for offline support, push notifications)
npx skills add https://github.com/sickn33/antigravity-awesome-skills --skill pwa-builder
```

After installing, restart Antigravity. Access skills via `/skill-name` in the command palette.

### For Cursor (Recommended — Most Practical)

Cursor doesn't use the same "skills CLI" as Antigravity, but it has something better: **`.cursorrules`** and **Custom System Instructions**.

Create a `.cursorrules` file in your project root. This acts as a permanent skill that applies to EVERY conversation.

---

## PART 3: THE MASTER `.cursorrules` FILE (Copy-Paste This)

Create a file named `.cursorrules` in your project root. Paste the entire block below:

```markdown
# PROJECT CONTEXT: Miss Mariam Salem English Academy
# A premium, gamified learning management system for an English teacher.
# Target: 500 students. Must feel like a $50,000 custom build. NOT AI-generated.
# Attribution: Every page must include "Made by Dani Isaac" in the footer.

## DESIGN SYSTEM (MANDATORY — NEVER DEVIATE)
- Primary: Deep Purple #6B21A8, Royal Purple #7C3AED
- Secondary: Lavender #E9D5FF, Soft Lavender #D8B4FE
- Accents: Gold #F59E0B, Soft Gold #FBBF24, Coral #FB7185, Deep Coral #F43F5E
- Backgrounds: White #FFFFFF, Off-White #FAFAFA
- Text: Deep Purple-Black #3B0764, Secondary Gray #6B7280
- Success: Green #10B981

## TYPOGRAPHY (MANDATORY)
- Headings: font-display (Playfair Display, 600/700 weight)
- Accent/Quotes: font-handwritten (Caveat, 400/500/600 weight)
- Body: font-sans (Inter, 400/500/600/700 weight)
- Numbers/Stats: font-mono (Space Grotesk, 500/700 weight)
- Type scale: Hero clamp(3rem, 8vw, 6rem), Section clamp(2rem, 5vw, 3.5rem), Body 1rem, Caption 0.875rem

## SPACING & SHAPES
- Cards: rounded-2xl (16px), padding p-6 to p-8
- Buttons: rounded-xl (12px), padding py-3 px-6
- Badges: rounded-full (pill shape)
- Max content width: 1280px. Hero is full-bleed.
- Section vertical padding: py-24 (96px)

## SHADOWS & EFFECTS
- Cards: shadow-[0_4px_24px_rgba(107,33,168,0.08)]
- Button hover: shadow-lg + scale-[1.02]
- Card hover: translateY(-4px) + shadow deepen
- Focus rings: ring-2 ring-purple-500 ring-offset-2

## ANIMATION RULES
- Hover transitions: 200ms, cubic-bezier(0.4, 0, 0.2, 1)
- Page transitions: fade 200ms + translateY(8px→0)
- Loading: Use Skeleton components, NEVER bare "Loading..." text
- Respect prefers-reduced-motion: disable floating letters and stacked scroll for users who prefer reduced motion
- GSAP for scroll animations. Framer Motion for React component animations. Lenis for smooth scroll.

## COMPONENT LIBRARY
- Use shadcn/ui components as base. Customize with Tailwind.
- Icons: Lucide React only. Never mix icon libraries.
- Forms: React Hook Form + Zod validation.
- Tables: TanStack Table (react-table) for sorting/filtering/pagination.
- Charts: Recharts for all data visualization.
- PDF: react-pdf for viewing, pdf-lib for annotations, jspdf + html2canvas for export.

## DATABASE RULES
- Use Supabase PostgreSQL with exact table names from schema.sql
- Every query must respect RLS (Row Level Security)
- Never expose service_role_key in client-side code
- Use parameterized queries only (no string concatenation in SQL)
- Index foreign keys and frequently queried columns

## FILE STRUCTURE PATTERN
- Components under 100 lines. Single responsibility.
- Co-locate related components: `AssignmentCard.tsx`, `AssignmentList.tsx`, `AssignmentDetail.tsx` in `/app/assignments/_components/`
- Hooks in `/hooks/`. Utilities in `/lib/`. Types in `/types/`.
- API routes in `/app/api/`. Server actions in `/app/actions/`.

## CODE QUALITY
- TypeScript strict mode. No `any` types unless absolutely necessary.
- Export interfaces for all component props.
- Use `useCallback` and `useMemo` for expensive computations.
- Images: Always use Next.js `<Image>` component with proper width/height.
- Error handling: Every async operation must have try/catch with user-friendly error messages.

## ANTI-PATTERNS (NEVER DO)
- Never use default gray backgrounds (#F3F4F6). Use white or #FAFAFA.
- Never use generic blue buttons. Use purple or gold gradients.
- Never leave console.log in production code.
- Never hardcode API keys, URLs, or config values. Use environment variables.
- Never build a 300-line component. Refactor into smaller files.
- Never skip mobile responsiveness. Design mobile-first.
- Never use unoptimized images. Always compress before commit.

## REFERENCE WEBSITES (PREMIUM QUALITY BENCHMARKS)
When generating UI, match the quality of these sites:
- Landing page hero: linear.app (clean gradient, confident typography)
- Stacked scroll: Apple Siri product page (smooth section transitions)
- Testimonials: portergaud.com (elegant carousel, staff introductions)
- Dashboard: clickup.com (dense but organized, clear CTAs)
- Animations: lusion.co (cinematic but performant)
- Educational feel: kentcollege.com (bold colors, parallax, AI chatbot)

## ATTRIBUTION
- Every page footer must contain: "Made by Dani Isaac" in Caveat font, 12px, white/70 opacity.
- Auth pages: Attribution below the login card.
```

**How to use this in Cursor:**
1. Save the file as `.cursorrules` in project root.
2. Cursor automatically reads it before every AI response.
3. You will see dramatically better, more consistent code.

---

## PART 4: CUSTOM SKILLS FOR THIS PROJECT

Beyond the general `.cursorrules`, create **feature-specific skill files** that you can `@` reference in Composer mode.

### Skill 1: Floating Letters Animation

Create `/skills/floating-letters.md`:

```markdown
# SKILL: Floating Letters Canvas Animation
# Reference: antigravity-animation (GitHub), January 3rd agency site

## Behavior
- Physics-based canvas animation using HTML5 Canvas 2D
- Particles: English alphabet letters (A-Z) and words (Dream, Learn, Achieve, English, Success, Grow, Excel, Future)
- 70% single letters, 30% words. Words are larger and slower.
- Base opacity: 0.08–0.15. White color (#FFFFFF).
- Movement: Slow upward drift + gentle horizontal sine wave. Velocity-based with friction.
- Depth-based scaling: closer particles are larger and more opaque.
- Density: 60–80 particles desktop, 30 mobile.

## Interaction
- Mouse proximity detection (120px radius).
- On approach: particle scales to 1.3x, opacity increases to 0.6.
- Glow effect: radial gradient from white to transparent, opacity 0.4.
- Glow color shifts subtly between white, soft gold (#FBBF24), and coral (#FB7185) based on cursor position.
- Wide, diffuse glow — like a flashlight in fog. Not a sharp outline.

## Performance
- Use sprite caching: pre-render each letter to offscreen canvas, draw with drawImage().
- Use requestAnimationFrame with proper frame timing.
- Target 60fps on iPhone 12+.
- Font in canvas: Caveat, sizes 20px–48px.

## Code Pattern
```typescript
class FloatingLetter {
  constructor(canvas: HTMLCanvasElement) { /* init position, velocity, size, opacity */ }
  update(mouseX: number, mouseY: number) { /* physics + interaction */ }
  draw(ctx: CanvasRenderingContext2D) { /* sprite draw */ }
}
// Main loop: requestAnimationFrame → clear → update all → draw all
```
```

**Usage in Cursor:**
> "@file skills/floating-letters.md Create the floating letters canvas component for the hero section. Use the exact physics and interaction specs from the skill file."

### Skill 2: Stacked Card Scroll

Create `/skills/stacked-scroll.md`:

```markdown
# SKILL: Stacked Card Scroll Effect
# Reference: Apple product pages, Phamily Pharma sticky cards

## Behavior
- Each section is position: sticky; top: 0; height: 100vh (or auto for content sections)
- As next section scrolls into view, it translates from y: 100vh to y: 0
- Scale transition: 0.98 → 1
- Border radius: 24px → 0 as it locks into place
- Duration: 2 full scroll movements (~800px scroll distance)
- Shadow during slide: 0 -20px 60px rgba(0,0,0,0.15)
- Previous section remains visible underneath with brightness(0.95)
- Mobile: same effect, reduced shadow, 1 scroll movement

## Implementation
- Use GSAP ScrollTrigger with scrub: true
- Use Lenis for smooth scroll (optional but recommended)
- Section wrapper: min-height: 100vh, position: relative
- Incoming card: position: absolute, top: 0, left: 0, width: 100%, z-index: incremental

## Code Pattern
```typescript
gsap.to(nextSection, {
  y: 0,
  scale: 1,
  borderRadius: 0,
  scrollTrigger: {
    trigger: sectionWrapper,
    start: "top bottom",
    end: "top top",
    scrub: 1,
  }
});
```
```

### Skill 3: Google Classroom-Style Assignment System

Create `/skills/assignment-system.md`:

```markdown
# SKILL: Google Classroom-Style Assignment System

## Data Model
- Assignment: id, group_id, title, instructions, due_date, max_points, attachments[], type
- Submission: id, assignment_id, student_id, files[], text_content, status, grade, feedback, checked_by, corrected_files[]
- One submission per student per assignment (UNIQUE constraint)

## UI Patterns
- Stream view: chronological cards, status badge (Assigned/Submitted/Graded/Missing)
- Detail view: two-column. Left = instructions + attachments. Right = "Your Work" upload area.
- Upload: drag-drop zone, accepts PDF/DOC/JPG/PNG/MP4/MP3, max 50MB, client-side compression for images.
- Side-by-side grading: Left = original (PDF viewer or image). Right = grade input + feedback + corrected file upload.
- PDF Annotation: highlight, text comment, checkmark stamp. Touch-screen friendly.

## Key Rules
- Student can submit only once. Confirmation modal required.
- After submission, status = 'submitted'. Cannot edit.
- When graded, student sees side-by-side view.
- Filters: by status, group, date. Fuzzy search by title.
```

### Skill 4: Payment Verification AI

Create `/skills/payment-verification.md`:

```markdown
# SKILL: InstaPay Screenshot AI Verification

## Flow
1. Student uploads screenshot → Supabase Storage (private bucket)
2. Webhook triggers Python microservice (FastAPI + EasyOCR)
3. OCR extracts: sender_name, recipient_name, amount, date, transaction_id, bank_name
4. Validation: amount matches announcement, date within 7 days, not duplicate (hash check)
5. Confidence score 0-100 stored in ocr_data JSONB
6. Telegram bot sends notification to Miss Mariam with inline ✅/❌ buttons
7. Auto-verify if confidence >= 95% after 10 minutes

## Security
- Encrypt screenshots at rest
- Never expose OCR data to students
- Log all verification actions in activity_logs
- Rate limit: 3 uploads per hour per student

## Python Microservice (FastAPI)
```python
from fastapi import FastAPI, HTTPException
import easyocr, requests, hashlib, json
from PIL import Image
from io import BytesIO

app = FastAPI()
reader = easyocr.Reader(['en', 'ar'])

@app.post("/verify-payment")
async def verify_payment(image_url: str, expected_amount: float):
    # Download image
    # Run OCR
    # Extract fields with regex
    # Validate
    # Return structured data + confidence
```
```

---

## PART 5: HOW TO USE TOP-TIER REFERENCES (Avoid the AI Look)

The #1 reason AI-generated websites look cheap is: **the AI has never seen a $50,000 website.** It was trained on average Bootstrap templates and WordPress blogs.

**You must SHOW it what premium looks like.**

### Method 1: Screenshot References (Best for Visual AI)

1. Go to these sites and take screenshots of specific sections:
   - **Linear.app** — Hero gradient, typography confidence
   - **Apple.com/iphone** — Scroll transitions, product photography spacing
   - **PorterGaud.com** — Testimonial sliders, staff carousels
   - **Lusion.co** — Canvas animations, mouse reactivity
   - **ClickUp.com** — Dashboard density, feature cards
   - **KentCollege.com** — Educational boldness, parallax

2. Save screenshots to `/references/` folder in your project.

3. In Cursor Composer, attach the screenshot and say:
   > "Create a hero section that matches the visual quality of this reference screenshot. Use our purple/gold design system. The layout should be: left side text + right side login card."

### Method 2: URL References (Best for Code AI)

When asking for code, paste the URL and describe what to copy:

> "Build a testimonial carousel similar to portergaud.com. Use Framer Motion for the slide transitions. Each card should have: a handwritten quote in Caveat font, 5 gold stars, student name and grade. Auto-scroll slowly, pause on hover."

### Method 3: Component Library References

Instead of letting AI invent components, tell it to use proven libraries:

> "Use Aceternity UI's 3D Card component for the pricing/feature cards. Customize the colors to match our purple/gold palette. Reference: https://ui.aceternity.com/components/3d-card"

> "Use MagicUI's animated beam for the connection between student and teacher in the marketing section. Reference: https://magicui.design/docs/components/animated-beam"

> "Use @react-bits text animations for the section headings. Reference: https://react-bits.dev/text-animations"

These libraries are **curated by human designers** and prevent the generic AI look.

### Method 4: The "Awwwards Score" Prompt

Add this to the end of major UI prompts:

> "This component should score at least 8/10 on Awwwards for design quality. It must feel premium, not template-like. Avoid generic Bootstrap patterns. Use unexpected spacing, subtle animations, and confident typography."

---

## PART 6: CURSOR-SPECIFIC POWER USER TIPS

### 1. Composer Mode (Ctrl+I)
Use this for multi-file changes. Select multiple files in the sidebar, then describe the feature.

**Example:**
- Select: `schema.sql`, `app/student/page.tsx`, `lib/supabase.ts`
- Prompt: "Build the complete student dashboard that fetches data from the students and groups tables. Use the exact schema from schema.sql. Style with our design system."

### 2. Tab Completion (Tab Key)
Cursor predicts your next line. When it suggests something good, press Tab. When it's wrong, keep typing to override.

**Pro tip:** Write a comment describing what you want, then press Tab:
```typescript
// Create a function that calculates the student's overall progress
// based on assignments, quizzes, and attendance. Return 0-100.
// [PRESS TAB HERE]
```

### 3. Chat with Context (Ctrl+L)
Select code → right-click → "Add to Chat" → ask questions about that specific code.

### 4. @ Symbols (MOST IMPORTANT)
| Symbol | What it does | When to use |
|--------|-------------|-------------|
| `@file` | Reference a specific file | "@file schema.sql Create a query that joins these tables" |
| `@folder` | Reference an entire folder | "@folder app/components Refactor all these to use the new design system" |
| `@codebase` | Search entire project | "@codebase Where is the payment verification logic?" |
| `@web` | Search the web | "@web What is the latest Next.js 14 app router pattern for API routes?" |
| `@docs` | Reference documentation | "@docs https://supabase.com/docs/reference/javascript/select" |

### 5. Custom System Instructions (Beyond .cursorrules)
In Cursor Settings → General → "Rules for AI" → paste a shorter version of your design system. This applies to ALL projects, while `.cursorrules` is project-specific.

---

## PART 7: VS CODE + GITHUB COPILOT SETUP (Alternative)

If you prefer VS Code over Cursor, configure GitHub Copilot with custom instructions:

### Step 1: Install Extensions
- GitHub Copilot
- GitHub Copilot Chat
- Tailwind CSS IntelliSense
- ES7+ React/Redux/React-Native snippets
- Prettier
- ESLint

### Step 2: Create `.github/copilot-instructions.md`

```markdown
# Copilot Instructions: Miss Mariam Salem Academy

## Design System
- Primary colors: Deep Purple #6B21A8, Gold #F59E0B, Lavender #E9D5FF
- Fonts: Playfair Display (headings), Inter (body), Caveat (accents)
- Use shadcn/ui components customized with Tailwind
- All pages must include "Made by Dani Isaac" in the footer

## Code Style
- TypeScript strict mode. No implicit any.
- Use React functional components with hooks.
- Use Zod for form validation.
- Use Supabase for database queries.
- Server actions for mutations. API routes for complex queries.

## Architecture
- Next.js 14 App Router
- File-based routing
- Co-located components in `_components/` folders
- Shared utilities in `/lib/`, hooks in `/hooks/`, types in `/types/`
```

### Step 3: Copilot Settings
In VS Code settings (JSON):
```json
{
  "github.copilot.enable": {
    "*": true,
    "markdown": true,
    "plaintext": false
  },
  "github.copilot.editor.enableAutoCompletions": true,
  "github.copilot.chat.codesearch.enabled": true,
  "github.copilot.nextEditSuggestions.enabled": true
}
```

### Step 4: Use Copilot Chat Effectively
- `/explain` → explains selected code
- `/fix` → fixes errors in selected code
- `/tests` → generates tests
- `/docs` → opens documentation

**Important:** Copilot is not as powerful as Cursor Composer for multi-file changes. For this project, **Cursor is strongly recommended**.

---

## PART 8: SAVING API CREDITS — THE EFFICIENCY PLAYBOOK

### Rule 1: Batch Your Requests
Don't ask for one button at a time. Ask for entire features.

**Bad (wastes credits):**
> "Create a login button." → *AI generates 10 lines.*
> "Now create a signup button." → *AI generates 10 lines.*
> "Now create a forgot password link." → *AI generates 5 lines.*

**Good (saves credits):**
> "Create the complete auth page with: login form (email, password, forgot password link), signup toggle (all student fields), and social proof banner. Use React Hook Form + Zod. Style with our design system." → *AI generates 200 lines in one shot.*

### Rule 2: Use Skills Instead of Repeating
Every time you say "use purple and gold," you burn tokens. Put it in `.cursorrules` once.

### Rule 3: Accept Tab Completions
Tab completions are FREE (included in your Copilot/Cursor subscription). Chat/Composer costs tokens. Use Tab for simple lines, Chat only for complex logic.

### Rule 4: Reuse Generated Code
If AI generates a perfect `Button` component, save it to `/components/ui/` and reuse it. Don't ask AI to generate buttons again.

### Rule 5: Use `@codebase` Instead of Pasting
Instead of pasting 100 lines of code into chat, say: "@codebase Find the bug in the payment verification flow." Cursor searches your entire project instantly.

### Rule 6: Write Your Own Boilerplate
AI is bad at boilerplate. Write your own:
- `lib/supabase.ts` (client setup)
- `lib/utils.ts` (cn helper)
- `types/index.ts` (common interfaces)
- `middleware.ts` (auth middleware)

Then tell AI: "Use the existing Supabase client from @file lib/supabase.ts"

---

## PART 9: THE "NO AI LOOK" CHECKLIST

Before shipping any page, verify it doesn't look AI-generated:

- [ ] **Typography is intentional.** Not just "Inter everywhere." Playfair Display for drama, Caveat for warmth, Space Grotesk for data.
- [ ] **Colors are unique.** Not default Tailwind slate/blue. Deep purple + gold + lavender is distinctive.
- [ ] **Spacing is generous.** Not cramped Bootstrap density. White space is your friend.
- [ ] **Animations are subtle.** Not bouncing entrances on every element. Restraint = premium.
- [ ] **Photography is real.** Miss Mariam's actual photo, not a stock image or AI-generated face.
- [ ] **Copy is human.** Not "Leverage our synergistic platform." Use Miss Mariam's actual voice.
- [ ] **Micro-interactions exist.** Buttons glow on hover. Cards lift. Links underline from center. These details add $10,000 of perceived value.
- [ ] **Attribution is present.** "Made by Dani Isaac" — a human signature, not a corporate footer.
- [ ] **Mobile feels native.** Not a shrunk desktop. Touch targets are 44px+. Bottom nav on mobile. Swipeable carousels.

---

## PART 10: QUICK REFERENCE — PROMPT TEMPLATES

Copy-paste these into Cursor Composer:

### Template A: Landing Page Section
```
Create a [SECTION NAME] section for the landing page.
Reference quality: [URL of awwwards site]
Design system: @file DESIGN_SYSTEM.md
Behavior: [describe scroll animation, hover effects, content]
Must include: "Made by Dani Isaac" attribution
Responsive: mobile-first, breakpoints sm/md/lg/xl
```

### Template B: Dashboard Feature
```
Build the [FEATURE NAME] for the student dashboard.
Database schema: @file schema.sql (tables: [table names])
Existing components: @folder app/dashboard/_components
Requirements: [list features]
Permissions: Only students can view their own data. Use RLS.
```

### Template C: Animation Component
```
Create a [ANIMATION NAME] component.
Reference: [URL or skill file]
Performance target: 60fps on iPhone 12
Accessibility: Respect prefers-reduced-motion
Props interface: [define props]
```

### Template D: API Route / Server Action
```
Create a [ACTION NAME] server action.
Input schema: [Zod schema]
Database: Use Supabase client from @file lib/supabase.ts
Security: Check user role from auth session. Validate RLS.
Error handling: Return { success: boolean, data?: T, error?: string }
```

---

**END OF ANTIGRAVITY SKILLS GUIDE**
**Remember: Skills are your secret weapon. They turn a generic AI into a specialist who knows your project inside and out. Invest 2 hours setting these up, save 50 hours of back-and-forth prompting.**
