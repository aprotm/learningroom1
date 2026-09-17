# Student Product UI/UX Research & Anti-AI Aesthetic Guidelines
**Project**: HSA Practice Platform (Đánh giá năng lực ĐHQGHN)  
**Document ID**: `HSA-RESEARCH-R8-STUDENT-UIUX`  
**Track**: TEAM 11 — STUDENT PRODUCT UI/UX (Non-Exam-Room Surfaces)  
**Author**: Principal Product Designer & Design Systems Lead  
**Date**: September 2026  
**Status**: Authoritative UI/UX Design System Specification (Research Phase — No production code modified)

---

## 1. Executive Summary & Design Mission

While the **CBT Exam Room** (analyzed in `r1_exam_room_ux.md`) demands strict, high-contrast, distraction-free examination ergonomics, the **Student Product Ecosystem** (Landing, Dashboard, Discovery, Exam Repository, History, Profile, Progress Analytics) demands a completely different design paradigm: **clarity, trust, academic authority, and cognitive calm** `[INFERENCE]`.

Modern educational web applications frequently suffer from severe visual degradation termed the **"AI Aesthetic"**—an over-saturated, over-cardified, excessively rounded, and visually noisy amalgam of generic templates that distract students and undermine academic credibility `[OBSERVATION]`.

This document establishes the authoritative diagnostic framework, design tokens, visual hierarchy, anti-AI aesthetic rules, and page-by-page specifications for all student-facing product surfaces.

---

## 2. Part A & B: The "AI Aesthetic" Disease — Comprehensive Diagnosis & Root Causes

### 2.1 The 10 Symptoms of Degraded Educational UI

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        THE 10 SYMPTOMS OF "AI-GENERATED" UI                            │
├───────────────────────────────┬────────────────────────────────────────────────────────┤
│ 1. Excessive Gradients        │ Purples, cyans, and neon glows everywhere with no logic │
│ 2. Cardification Overload     │ Cards inside cards inside cards; borders everywhere    │
│ 3. Extreme Border Radii       │ `rounded-3xl` (24px+) on tiny buttons and data rows   │
│ 4. Marketing Fluff Copy       │ "Hệ thống AI đột phá vũ trụ", "Đỉnh cao khảo thí"      │
│ 5. Gratuitous Micro-Interactions│ Everything bounces, scales 1.05x, and spins on hover │
│ 6. Lack of Typographic Scale  │ 12 font sizes on one screen with arbitrary line heights│
│ 7. Emoji Icon Abuse           │ 🔥 ⚡ 🎯 🚀 inserted into every single heading and badge│
│ 8. Visual Noise & Glow Overload│ `blur-3xl` color blobs covering 60% of the background │
│ 9. Low Information Density    │ Massive whitespace hiding actual test data & questions │
│ 10. Broken Mobile Translation │ Desktop 4-column cards stacked into an endless scroll  │
└───────────────────────────────┴────────────────────────────────────────────────────────┘
```

### 2.2 Root Cause Analysis

1. **Component-First (Bottom-Up) Assembly without Information Architecture**: Designing isolated cards in Figma or generating random React components via AI prompts without first establishing the hierarchical information structure of the student task.
2. **Confusing Decorative Visuals with Perceived Quality**: Believing that "glassmorphism", neon glows, and gradient text make a product look "modern", when in reality they increase cognitive load and signal amateurism to serious examinees.
3. **Absence of Strict Design Tokens**: Allowing arbitrary Tailwind utility combinations (`bg-gradient-to-r from-blue-600 to-indigo-900`, `shadow-2xl`, `rounded-2xl`) on every individual element rather than enforcing a restrained, semantic token palette.
4. **Copywriting Inflation**: Substituting substance with hyperbolic marketing jargon instead of presenting clear, actionable academic metrics (e.g., "Mục tiêu: 110/150 điểm" vs "Trải nghiệm đỉnh cao công nghệ").

---

## 3. Part C: Global Information Architecture & Sitemap

```
                               [ HSA PRACTICE PLATFORM ]
                                           │
         ┌─────────────────────────────────┴─────────────────────────────────┐
         ▼                                                                   ▼
   [ PUBLIC SURFACE ]                                              [ AUTHENTICATED SURFACE ]
   ├── 1. Landing / Overview                                       ├── 2. Student Dashboard (/dashboard)
   ├── 5. Exam Discovery (/exams)                                  │   ├── Overview & Goal Meter
   │   ├── Category Tabs (Full / Math / Lit / Sci / Eng)           │   ├── Section Performance Breakdown
   │   ├── Search & Filter Bar                                     │   └── Recent Attempts & Retake
   │   └── Exam Cards Grid & List View                             ├── 3. Practice Hub (/practice)
   ├── 6. Practice Discovery (Chuyên đề)                           │   ├── Topical Problem Sets
   ├── 14. Terms, Privacy & Disclaimer (/terms, /privacy)          │   └── Misconception Drills
   └── 15. Auth Flow (/auth/login, /auth/register)                 ├── 7. Attempt History & Solutions (/history)
                                                                   ├── 10. Candidate Profile & Target Settings (/profile)
                                                                   └── 11. System Notifications & Alerts (/notifications)
```

---

## 4. Part D, E, F, G, H, I: Visual Direction & Authoritative Design Tokens

### 4.1 Visual Direction: "Academic Precision & Cognitive Calm"
- **Mood**: Serious, focused, trustworthy, academic, highly legible.
- **Metaphor**: A clean, premium university library or official testing desk—not a mobile arcade game or SaaS landing page.

### 4.2 Typography System (`Be Vietnam Pro` + `JetBrains Mono`) `[FACT]` & `[INFERENCE]`
Vietnamese diacritics stack vertically (e.g., `ổ`, `ễ`, `ậ`). Generic system fonts (Inter, Roboto) often clip upper tone marks or display awkward vertical baselines. The platform strictly enforces **Be Vietnam Pro**:

| Token Name | Size | Line Height | Weight | Tracking | Usage |
|---|---|---|---|---|---|
| `text-display` | 32px (2rem) | 40px (1.25) | Bold (700) | -0.02em | Hero Headings on Desktop |
| `text-title-lg` | 24px (1.5rem) | 32px (1.33) | Bold (700) | -0.015em | Page Titles, Section Headers |
| `text-title-md` | 18px (1.125rem) | 26px (1.44) | SemiBold (600) | -0.01em | Card Titles, Modal Headers |
| `text-body` | 15px (0.9375rem) | 24px (1.6) | Regular (400) | 0 | Standard text, question stems |
| `text-body-bold`| 15px (0.9375rem) | 24px (1.6) | SemiBold (600) | 0 | Strong emphasis, table cells |
| `text-caption` | 13px (0.8125rem) | 18px (1.38) | Medium (500) | +0.01em | Secondary metadata, timestamps |
| `text-overline`| 11px (0.6875rem) | 16px (1.45) | Bold (700) | +0.05em | Category pills, table headers |
| `text-mono` | 14px (0.875rem) | 20px (1.42) | Regular (400) | 0 | Numerical scores, timer, codes |

### 4.3 Color Palette (Restrained, Semantic & Accessible)
Rejecting arbitrary saturated gradients, the palette relies on a sober Navy, Slate, and functional feedback accents meeting WCAG 2.2 AA contrast ratios ($4.5:1$ for text, $3:1$ for UI controls):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               SEMANTIC COLOR PALETTE                                   │
├──────────────────────┬────────────────────────┬────────────────────────────────────────┤
│ COLOR TOKEN          │ HEX CODE               │ SEMANTIC USAGE                         │
├──────────────────────┼────────────────────────┼────────────────────────────────────────┤
│ `navy-950` (Primary) │ `#0F172A` (Slate 900)  │ Primary headings, active tab state     │
│ `navy-900`           │ `#1E293B` (Slate 800)  │ Secondary headings, hero background    │
│ `blue-600` (Accent)  │ `#2563EB` (Blue 600)   │ Primary action buttons, active links   │
│ `blue-50` (Surface)  │ `#EFF6FF` (Blue 50)    │ Selected item highlight, active card   │
│ `slate-500` (Muted)  │ `#64748B` (Slate 500)  │ Secondary metadata, breadcrumbs, icons │
│ `slate-200` (Border) │ `#E2E8F0` (Slate 200)  │ Standard hairline borders (1px)        │
│ `slate-50` (Canvas)  │ `#F8FAFC` (Slate 50)   │ Page background                        │
│ `emerald-600` (Success)│ `#059669` (Emerald 600)│ Correct answer, completed exam badge   │
│ `amber-600` (Warning) │ `#D97706` (Amber 600)  │ Flagged questions, deadline warnings   │
│ `rose-600` (Danger)   │ `#E11D48` (Rose 600)   │ Incorrect answer, destructive actions  │
└──────────────────────┴────────────────────────┴────────────────────────────────────────┘
```

### 4.4 Spacing, Radii & Elevation Rules
- **Spacing Grid**: Strict 4px/8px modular scale (`gap-2` = 8px, `gap-3` = 12px, `gap-4` = 16px, `gap-6` = 24px, `p-6` = 24px).
- **Border Radius Hierarchy**:
  - `rounded-md` (6px): Small badges, tag pills, input fields.
  - `rounded-lg` (8px): Action buttons, dropdowns, table cells.
  - `rounded-xl` (12px): Standard cards, modal dialogs, exam cards.
  - `rounded-2xl` (16px): Large container surfaces (Hero banners).
  - **Rule**: *Never use `rounded-3xl` or `rounded-full` on rectangular data cards.*
- **Elevation (Shadows)**:
  - Default cards: 1px border (`border-slate-200`) + subtle shadow (`shadow-xs` or `shadow-sm`).
  - Dropdown / Modals: `shadow-lg` + `border-slate-200`.
  - **Rule**: *Never use multi-color neon drop shadows or massive `shadow-2xl` blurs.*

---

## 5. Part J, K, L: Component Architecture & Responsive Ergonomics

### 5.1 The 6 Core Reusable Components

#### 1. The Exam Card (`<ExamCard />`)
- **Structure**:
  - Top: Category Pill (`Đề Full 150 câu` / `Định lượng`) + Standard duration (`195 phút`).
  - Middle: Exam Title (`text-title-md`, max 2 lines with clamp) + Subtitle/source citation.
  - Bottom: Metadata Bar (Question count, Section count, Attempt count) + Primary Action (`Làm bài thi` / `Xem trước`).
- **Hover Behavior**: Subtle border transition (`border-slate-200` $ightarrow$ `border-blue-400`) and `translate-y-[-2px]` over 150ms. No glowing blurs or card scaling.

#### 2. The Filter & Search Bar (`<DiscoveryFilter />`)
- **Structure**: Horizontal scrollable tab pills for categories (`Tất cả`, `Full 150 câu`, `Toán học`, `Ngôn ngữ`, `Khoa học`, `Tiếng Anh`) paired with an instantaneous search input (`placeholder="Tìm kiếm theo mã đề, năm thi..."`).
- **Responsive**: Sticky below header on mobile with horizontal touch-swipe.

#### 3. The Score Summary Hero (`<ScoreSummaryHero />`)
- **Structure**: Clean 3-part layout (Left: Candidate Identity & Target; Middle: Score Progress Meter `110/150đ`; Right: 3 Key Metrics `Đã làm`, `Cao nhất`, `Trung bình`).
- **Rule**: Pure solid dark navy background (`bg-slate-900`) with crisp white typography. No floating blobs.

#### 4. The Mini-Screen Exam Preview Modal (`<ExamPreviewModal />`)
- **Structure**: Replaces useless text popups with an authentic live mini-preview displaying 2–3 genuine sample questions from the exam, complete with rendered KaTeX formulas and diagram lightbox.

#### 5. The Empty State Component (`<EmptyState />`)
- **Structure**: Simple outlined icon (Slate 400) + Clear Heading + 1-sentence explanation + Direct action button (`Khám phá đề thi` / `Xóa bộ lọc`).

#### 6. The Loading Skeleton (`<ExamCardSkeleton />`)
- **Structure**: Geometric pulse placeholder matching exact dimensions of the actual ExamCard, preventing Layout Shifts (CLS = 0).

---

## 6. Part M: Page-by-Page Product Specifications

### 1. Landing / Home Page (`/`)
- **Purpose**: Welcoming students, establishing academic trust, and providing direct entry to practice.
- **Components**:
  - Hero: "Luyện thi Đánh giá năng lực ĐHQGHN chuẩn hóa" + 2 CTA buttons ("Vào thi ngay", "Xem kho đề").
  - Value Props (3 Columns): 100% CBT Simulation, In-depth Explanations, Target Analytics.
  - Featured Exams Grid: Top 6 most popular exams.
  - Clean Footer: Terms, Privacy, Disclaimer, Contact.

### 2. Student Dashboard (`/dashboard`)
- **Purpose**: The student command center.
- **Tab 1: Tổng quan & Năng lực**: Goal progress meter (110/150đ), Radar 5-axis competency breakdown, Strengths/Weaknesses diagnostic cards.
- **Tab 2: Lịch sử làm bài**: Filterable list of all past attempts with section scores (P1/P2/P3), completion date, and direct "Làm lại" / "Xem giải" buttons.
- **Tab 3: Bảng vàng xếp hạng**: Top scores with podium badges (Gold/Silver/Bronze) and user rank highlight.

### 3. Exam Repository (`/exams`)
- **Purpose**: Complete catalog of all available full and topical exams.
- **Layout**: Hero search header + Category pill filter bar + 3-column responsive grid (1-column on mobile).
- **Controls**: Sort by newest, popularity, or difficulty.

### 4. Attempt Result & Solution Review (`/exam/[id]/result`)
- **Purpose**: Deep pedagogical feedback after submission.
- **Components**:
  - Score Card: Overall score (e.g. 118/150) + Section Breakdown (Toán: 42/50, Văn: 38/50, KHTN: 38/50).
  - Question-by-Question Review Matrix: Full question stem, student choice, correct answer, detailed pedagogical step-by-step solution with KaTeX.

---

## 7. Part N: The 10 "Anti-AI-Aesthetic" Rules

1. **Rule 1 — No Gradient Text**: Text must be solid, high-contrast colors (`text-slate-900`, `text-white`, `text-blue-600`). Never use `bg-clip-text text-transparent bg-gradient-to-r`.
2. **Rule 2 — No Floating Blur Blobs**: Ban `bg-purple-500/20 rounded-full blur-3xl` absolute elements floating behind content. Use clean, subtle borders and solid backgrounds.
3. **Rule 3 — Max 1 Card Nesting Level**: A card may contain rows or tables, but never another bordered shadow card inside it.
4. **Rule 4 — Restrained Radii**: Buttons and inputs use `rounded-lg` (8px). Cards use `rounded-xl` (12px). Ban `rounded-3xl` on data containers.
5. **Rule 5 — Factual, Grounded Microcopy**: Ban "Đột phá AI", "Công nghệ vũ trụ", "Đỉnh cao khảo thí". Use factual Vietnamese ("150 câu hỏi chuẩn hóa", "Tính giờ 195 phút", "Thống kê điểm từng phần").
6. **Rule 6 — Maximum 3 Colors per Viewport**: Primary Dark (`slate-900`), Action Accent (`blue-600`), and Neutral Gray (`slate-500`). Green and Red are reserved exclusively for correct/incorrect feedback.
7. **Rule 7 — Strict 16px Grid System**: Every margin and padding must align to the 4/8/16/24px scale.
8. **Rule 8 — Zero Layout Shift Skeletons**: Loading states must exactly mimic the geometric dimensions of the loaded content.
9. **Rule 9 — 48px Minimum Touch Targets on Mobile**: Every clickable button, OMR bubble, and tab must be at least 48x48px on touch devices.
10. **Rule 10 — Content-First Density**: Ensure at least 60% of the viewport is dedicated to actual academic content (questions, exam cards, scores), not massive decorative padding.

---

## 8. Part O: Things Explicitly NOT to Build (Over-engineering Blacklist)

1. ❌ **Do NOT build 3D Three.js rotating badges or canvas particle effects.**
2. ❌ **Do NOT build confetti animations that block the screen upon submitting an exam.**
3. ❌ **Do NOT build dark/light mode switches with 10 different neon theme options.**
4. ❌ **Do NOT build chat bubble floating widgets that obscure mobile question navigation.**
5. ❌ **Do NOT build AI avatar voice readers for reading questions.**
6. ❌ **Do NOT build gamified coin/gem reward economies.**
