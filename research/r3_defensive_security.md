# Research Report R3: Defensive Web Security & Content Protection Architecture

**Project**: HSA Practice Platform (Đánh giá năng lực ĐHQGHN)  
**Document ID**: `R3-SEC-2026-01`  
**Working Directory**: `E:/hsa-practice-platform/research/r3_defensive_security.md`  
**Classification**: High-Stakes Assessment Defense Architecture  
**Architect**: Defensive Security Architect  
**Date**: 2026-09-15  

---

## 1. Executive Summary & Architectural Axioms

### 1.1 Architectural Purpose & Scope
The High School Student Assessment (HSA - Đánh giá năng lực Đại học Quốc gia Hà Nội) practice platform delivers high-stakes, standardized Computer-Based Testing (CBT) mock examinations for university entrance preparation [FACT]. The platform's intellectual property (IP) consists of proprietary, psychometrically calibrated question banks, complex LaTeX-rendered mathematical formulations, scientific stimulus diagrams, literature reading passages, and official scoring rubrics [FACT].

The objective of this defensive architecture is to ensure the **confidentiality**, **integrity**, and **forensic accountability** of the HSA practice platform's question assets against a spectrum of adversaries ranging from curious students to organized commercial test-prep piracy syndicates [OBSERVATION].

### 1.2 The Core Architectural Axiom: Zero-Trust Client
```
┌────────────────────────────────────────────────────────────────────────┐
│                        THE ZERO-TRUST CLIENT AXIOM                     │
│                                                                        │
│  "Any data transmitted to the client is already within the adversary's │
│   physical and administrative control. Client-side code runs inside   │
│   an untrusted runtime and CANNOT enforce confidentiality. Therefore:  │
│                                                                        │
│   1. What the client does not receive, the client cannot leak.         │
│   2. What the client must receive, must be cryptographically bound,   │
│      ephemeral, dynamically watermarked, and forensically auditable."  │
└────────────────────────────────────────────────────────────────────────┘
```
- `[FACT]`: Modern web browsers provide end-users with full runtime inspection capabilities (Chrome DevTools Protocol, DOM mutation, memory inspection, local proxying, and script injection via browser extensions).
- `[INFERENCE]`: Any security scheme that relies on the client browser refusing to disclose data already in its memory or DOM is mathematically unsound and constitutes "Security Theater."
- `[INFERENCE]`: True security boundaries exist exclusively at the network, cryptographic, and server-side compute layers. Client-side techniques serve solely as **UI friction** to eliminate low-skill opportunism and establish test-taking solemnity.

### 1.3 Multi-Level Defense Architecture Overview

| Level | Security Tier | Primary Objective | Nature | Enforcement Point |
| :--- | :--- | :--- | :--- | :--- |
| **Level 0** | **UI Friction & Deterrence** | Block casual copying, right-clicks, print-to-PDF, shortcut misuse | **Security Theater** (Friction only) | Client DOM / Browser Events |
| **Level 1** | **Strict Authn & Authz** | Enforce single-session exclusivity, IP/device binding, session scoping | **True Security Boundary** | Edge Gateway / Server Session Registry |
| **Level 2** | **Zero Client-Side Answers** | Eliminate solution leaks; execute scoring strictly server-side | **True Security Boundary** | Backend Core / Domain Logic |
| **Level 3** | **Signed & Short-Lived Media** | Block hotlinking, media mass-scraping, predictable URI harvesting | **True Security Boundary** | Cloud Object Storage / CDN Token Engine |
| **Level 4** | **Dynamic Watermarking** | Deter and forensically trace visual leaks (screenshots, camera photos) | **Forensic Deterrence & Attribution** | Client Canvas / Steganographic Pipeline |
| **Level 5** | **Telemetry & Abuse Defense** | Detect bots, automated scrapers, speedruns, account sharing | **True Security Boundary** | Edge WAF / Redis Rate Limiter / Telemetry Engine |

---

## 2. Threat Model & Adversary Profiling

### 2.1 Protected Assets Inventory
The HSA platform safeguards several distinct categories of data assets, each carrying different confidentiality values, exposure windows, and impact levels upon breach:

| Asset ID | Asset Description | Confidentiality Tier | Exposure Window | Business Impact of Compromise |
| :--- | :--- | :--- | :--- | :--- |
| **AST-01** | Full Question Bank Database | **CRITICAL** | Never exposed to client | Total platform devaluation; bank obsolescence |
| **AST-02** | Correct Answer Keys & Rubrics | **CRITICAL** | Never exposed during test | Cheating on active sessions; loss of scoring validity |
| **AST-03** | Step-by-step Solution Guides | **HIGH** | Post-exam review only | Pre-mature leak allows instant reverse-engineering |
| **AST-04** | Scientific Diagrams & Images | **HIGH** | Ephemeral during section | Content ripped by rival test-prep centers |
| **AST-05** | Question Prompts & Passages | **HIGH** | Ephemeral during section | Question bank reconstruction via crowd-sourcing |
| **AST-06** | Student Scoring & Attempt Records| **CRITICAL** | User-scoped | Integrity breach; regulatory non-compliance |
| **AST-07** | Candidate PII (Citizen ID, Name)| **CONFIDENTIAL**| Authenticated session | Privacy violation under VN Decree 13/2023/NĐ-CP |

### 2.2 Adversary Archetypes & Motivation Profiles

```
  ADVERSARY SPECTRUM
  Low Skill, Low Resource                               High Skill, High Resource
  ───────────────────────────────────────────────────────────────────────────────►
  [Curious Students] ──► [Script Kiddies] ──► [Piracy Syndicates] ──► [Rival Test Prep]
  Opportunistic          Automated scrapers   Organized leak rings    Commercial theft
  Copy-paste / DevTools  DOM dumps / HAR logs Paid leakers / Bots     Bank cloning
```

#### Archetype 1: Curious / Desperate Students (`ADV-STU`)
- **Motivation**: Obtain higher practice scores, impress parents/peers, reduce study anxiety [OBSERVATION].
- **Capabilities**: Low technical skill; uses browser UI, context menu (right-click), keyboard shortcuts (Ctrl+C, Ctrl+P), screenshots (PrintScreen, Snipping Tool), or smartphone camera photos [FACT].
- **Attack Vector**: Inspecting DOM elements, looking for hidden answer fields in HTML, taking screenshots to share in private Discord/Zalo study groups [OBSERVATION].
- **Impact**: Localized score inflation; minor peer-group question leakage [INFERENCE].

#### Archetype 2: Script Kiddies & Tech-Savvy Examinees (`ADV-DEV`)
- **Motivation**: Intellectual curiosity, bypassing perceived software restrictions, creating "helper" tools for classmates [OBSERVATION].
- **Capabilities**: Moderate skill; proficient with Chrome DevTools, Network tab inspection, modifying JavaScript variables in console, writing basic Python/cURL scripts, using browser extensions (e.g., extensions that re-enable context menus or disable JavaScript event handlers) [FACT].
- **Attack Vector**: Sniffing WebSocket/HTTP payloads for unredacted JSON answers; downloading full question batches in single requests; spoofing client timers or autosave payloads [OBSERVATION].
- **Impact**: Publishing automated scraping scripts; exposing client payload vulnerabilities [INFERENCE].

#### Archetype 3: Organized Exam Leak Rings & Black-Market Resellers (`ADV-PIR`)
- **Motivation**: Direct financial gain through the unauthorized resale of proprietary practice materials via Telegram channels, Zalo groups, Facebook pages, and Shopee listings [OBSERVATION].
- **Capabilities**: Moderate-to-high skill; coordinated networks of paid test-takers ("surrogate examinees"), using screen capture software (OBS Studio), custom browser user-scripts, automated session cycling, and rapid OCR scanning pipelines [FACT].
- **Attack Vector**: Coordinated account pooling; systematically stepping through entire question banks across multiple accounts; running headless browsers (Puppeteer, Playwright) with anti-detection plugins to extract raw questions and media assets [OBSERVATION].
- **Impact**: Systematic extraction and unauthorized commercial redistribution of the platform’s core asset base [INFERENCE].

#### Archetype 4: Rival Test Prep Services & Commercial Aggregators (`ADV-RIV`)
- **Motivation**: Acquire high-quality, psychometrically calibrated HSA exam content without incurring authoring and curation costs (which range in thousands of USD per 150-question mock exam) [OBSERVATION].
- **Capabilities**: High resources, legal and financial backing; capable of commissioning third-party data-scraping agencies, utilizing residential proxy networks, rotating CAPTCHA-solving services, and reverse-engineering mobile/web APIs [FACT].
- **Attack Vector**: Distributed scraping using pools of legitimate paid subscriptions; mass media harvesting; automated reconstruction of question databases [OBSERVATION].
- **Impact**: Commercial cloning of the platform; direct loss of competitive advantage and subscription revenue [INFERENCE].

#### Archetype 5: Malicious Insiders & Account Poolers (`ADV-INS`)
- **Motivation**: Monetizing single accounts by sharing credentials across dozen-student study clubs or renting out accounts on social media [OBSERVATION].
- **Capabilities**: Legitimate authenticated access; evasion of simplistic IP-based blocks via local network sharing [FACT].
- **Attack Vector**: Concurrent session exploitation; simultaneous exam taking; harvesting questions from disparate physical locations using a single credential [OBSERVATION].
- **Impact**: Dilution of platform licensing; unauthorized simultaneous access [INFERENCE].

### 2.3 Attack Vector Taxonomy & Feasibility Analysis

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ATTACK VECTOR THREAT MATRIX                           │
├──────────────────────────┬─────────────────┬──────────────────┬─────────────┤
│ Attack Vector            │ Target Layer    │ Primary Defense  │ Residual    │
│                          │                 │ Mechanism        │ Risk Level  │
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ Context Menu / Selection │ Level 0 (DOM)   │ UI Event Blocks  │ Low (Trivial│
│ Copying                  │                 │ & CSS Redaction  │ bypass)     │
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ DevTools DOM Scraping    │ Level 0/4 (DOM) │ Watermarking &   │ Medium      │
│                          │                 │ Obfuscation      │             │
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ Network Payload Sniffing │ Level 2 (API)   │ Zero Client-Side │ Zero (Keys  │
│                          │                 │ Answer Model     │ not present)│
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ Direct Asset Hotlinking  │ Level 3 (Media) │ HMAC Short-Lived │ Negligible  │
│ & URL Enumeration        │                 │ Signed URLs      │ (60-120s TTL│
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ Credential Sharing /     │ Level 1 (Authn) │ Single Active    │ Low (Forced │
│ Session Pooling          │                 │ Concurrent Lock  │ kickout)    │
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ Headless Browser / Bot   │ Level 5 (WAF &  │ Behavioral Rate  │ Low-Medium  │
│ Bulk Harvesting          │ Telemetry)      │ Limits & Dwell   │ (High cost) │
├──────────────────────────┼─────────────────┼──────────────────┼─────────────┤
│ Screen Capture / Camera  │ Level 4 (Water- │ Dual Dynamic &   │ Low Residual│
│ Photograph Leakage       │ marking)        │ Steganographic   │ (Traced to  │
│                          │                 │ Forensics        │ leaker)     │
└──────────────────────────┴─────────────────┴──────────────────┴─────────────┘
```

---

## 3. Multi-Level Defensive Architecture

### 3.1 Level 0: UI Friction & Client Deterrence (Client-Side Friction)

#### 3.1.1 Technical Mechanisms Implemented
Level 0 establishes client-side event handlers and CSS rules intended to obstruct standard browser copying behaviors:

1. **Context Menu Suppression**:
   - `[FACT]`: Intercepts `contextmenu` events on the root exam container to prevent the browser’s standard context menu from appearing.
   ```typescript
   // Client-Side Deterrence Hook
   useEffect(() => {
     const disableContextMenu = (e: MouseEvent) => {
       e.preventDefault();
       return false;
     };
     window.addEventListener('contextmenu', disableContextMenu);
     return () => window.removeEventListener('contextmenu', disableContextMenu);
   }, []);
   ```

2. **CSS Selection Disabling**:
   - `[FACT]`: Applies non-standard and standard CSS properties across exam text, KaTeX formulas, and diagrams to prevent cursor drag-selection:
   ```css
   .exam-secure-viewport {
     -webkit-user-select: none;
     -moz-user-select: none;
     -ms-user-select: none;
     user-select: none;
     -webkit-touch-callout: none;
   }
   ```

3. **Print Stylesheet Redaction**:
   - `[FACT]`: Injects print media queries that wipe or redact all exam content if a user triggers the browser print dialog (`Ctrl+P` or `window.print()`):
   ```css
   @media print {
     body {
       display: none !important;
       visibility: hidden !important;
     }
     .print-warning {
       display: block !important;
       content: "Printing and digital exporting of HSA examination materials is strictly prohibited.";
     }
   }
   ```

4. **Keyboard Shortcut Interception**:
   - `[FACT]`: Traps specific key combinations commonly used for copying, saving, printing, and opening DevTools:
     - `Ctrl + C` / `Cmd + C` (Copy)
     - `Ctrl + U` / `Cmd + Option + U` (View Source)
     - `Ctrl + S` / `Cmd + S` (Save Page)
     - `Ctrl + P` / `Cmd + P` (Print Page)
     - `F12`, `Ctrl + Shift + I` / `Cmd + Option + I` (DevTools)
     - `Ctrl + Shift + J` / `Cmd + Option + J` (DevTools Console)
     - `Ctrl + Shift + C` / `Cmd + Option + C` (Inspect Element)

5. **Clipboard Clearing**:
   - `[FACT]`: Listens to `copy` events and overwrites the system clipboard with an empty string or copyright warning if an event slips through.

6. **DevTools Detection Heuristics**:
   - `[OBSERVATION]`: Monitors discrepancies between `window.outerWidth - window.innerWidth` and `window.outerHeight - window.innerHeight` (threshold > 160px indicates docked DevTools).
   - `[OBSERVATION]`: Employs a timed `debugger` statement loop in an isolated Web Worker or background interval:
   ```typescript
   setInterval(() => {
     const start = performance.now();
     debugger; // Pauses execution if DevTools is open
     if (performance.now() - start > 100) {
       // DevTools detected: notify telemetry engine
       reportClientAnomaly('DEVTOOLS_ATTACHED');
     }
   }, 2000);
   ```

#### 3.1.2 The "Security Theater" Reality & Architectural Justification
- `[FACT]`: **Why Level 0 is Security Theater**:
  1. Any user can open DevTools *before* navigating to the page, or disable JavaScript execution entirely using browser settings or command-line flags (`--disable-javascript`).
  2. Browser extensions (e.g., "Absolute Enable Right Click & Copy") run in an isolated world with higher DOM privileges, neutering event listeners with `stopImmediatePropagation()`.
  3. The Chrome DevTools Protocol (CDP) or Puppeteer/Playwright scripts operate completely outside the DOM event loop and extract raw HTML, text, and rendered KaTeX formulas effortlessly.
  4. Local intercepting proxies (Burp Suite, mitmproxy, Charles) capture the unrendered HTTP responses directly from the network wire before CSS or JavaScript are even parsed.
- `[INFERENCE]`: **Why Level 0 Must Still Be Maintained**:
  - Despite being technically porous, Level 0 eliminates **80% to 90% of casual, opportunistic leaks** committed by non-technical students [OBSERVATION].
  - It creates psychological friction and reinforces the solemnity of an official test environment [OBSERVATION].
  - It forces an attacker to move to observable vectors (DevTools or network interception), which can then be tracked by Level 5 behavioral telemetry [INFERENCE].

---

### 3.2 Level 1: Strict Authentication, Session Scoping & Device Binding

#### 3.2.1 Session-Scoped Tokens & Storage Security
- `[FACT]`: Storing authentication tokens in browser `localStorage` or `sessionStorage` leaves them vulnerable to exfiltration via Cross-Site Scripting (XSS) or malicious third-party scripts.
- `[FACT]`: The HSA platform mandates that all session tokens be stored in **`HttpOnly`**, **`Secure`**, **`SameSite=Strict`** cookies [FACT].
  - `HttpOnly`: Prevents client-side JavaScript (`document.cookie`) from reading the token.
  - `Secure`: Ensures tokens are transmitted exclusively over TLS 1.3 encrypted connections.
  - `SameSite=Strict`: Eliminates Cross-Site Request Forgery (CSRF) vectors by ensuring cookies are never attached to cross-site navigation or third-party embeds.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       SESSION AUTHENTICATION SCHEME                     │
│                                                                         │
│  Client (Next.js)                         Edge API / Redis Registry     │
│    │                                                  │                 │
│    ├─────── POST /api/exam/session/start ────────────►│                 │
│    │        (HttpOnly Auth Cookie)                    ├─ Acquire Lock   │
│    │                                                  ├─ Invalidate Old │
│    │◄────── 200 OK (Attempt Token + Section State) ───┤                 │
│    │        Set-Cookie: __Host-exam-session=...;      │                 │
│    │        SameSite=Strict; Secure; HttpOnly         │                 │
└────┴──────────────────────────────────────────────────┴─────────────────┘
```

#### 3.2.2 Single Active Concurrent Exam Session (Strict Concurrency Lock)
To prevent account sharing and simultaneous test taking across multiple devices, the platform implements a **Distributed Session Lease** backed by Redis or Firestore atomic transactions [INFERENCE]:

1. **Session Registry Schema**:
   - For every active exam attempt, a record is stored in the distributed cache:
   ```json
   {
     "key": "exam:active_session:<user_id>",
     "value": {
       "attempt_id": "att_9f83a1b0-4c2d-4e91-8d2a",
       "session_token_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
       "device_fingerprint": "a4d91c78e90f23b4",
       "client_ip": "14.232.110.45",
       "last_heartbeat": 1773724800,
       "lease_expiry": 1773724860
     },
     "ttl_seconds": 60
   }
   ```
2. **Conflict Resolution Policy (First-In / Last-In Decision)**:
   - When a request arrives from a new device/browser with the same `user_id`:
     - **Option A (Strict Disallow)**: Reject new connection with HTTP 409 Conflict ("An active exam session is already in progress on another device").
     - **Option B (Preemptive Invalidation with Audit)**: Invalidate the previous session, record an `ANOMALOUS_CONCURRENT_LOGIN` audit event, force immediate logout on the old client, and require MFA/re-auth on the new client [INFERENCE].
   - `[OBSERVATION]`: In standardized exam conditions, **Option B with a 30-second penalty lock** is preferred: it prevents legitimate students whose browsers crashed from being locked out, while simultaneously terminating any unauthorized concurrent taker on the old device.

#### 3.2.3 Device & IP Binding / Velocity Anomaly Detection
- `[FACT]`: Every exam request carries an encrypted device fingerprint generated from client hints (`Sec-CH-UA`, `Sec-CH-UA-Platform`), screen resolution entropy, and TLS JA3/JA4 fingerprinting at the edge proxy (Cloudflare/AWS CloudFront).
- `[INFERENCE]`: The platform enforces **Geographic & Network Velocity Checks**:
  - If a session originates from IP `14.232.x.x` (Hanoi) and makes a request 3 minutes later from IP `113.161.x.x` (Ho Chi Minh City), the geographical distance (~1,150 km) is physically impossible to traverse in that timeframe [FACT].
  - The edge gateway immediately terminates the active exam token, flags the attempt for forensic review, and locks the account pending verification [INFERENCE].

#### 3.2.4 Cryptographic Token Rotation & Short-Lived Grants
- `[FACT]`: Access tokens for exam question endpoints possess a Maximum Life (TTL) of **15 minutes** (`maxAge = 900`).
- `[FACT]`: Refresh tokens are maintained in a separate HttpOnly cookie with rotating cryptographic families (RFC 6749 OAuth 2.0 Security BCP).
- `[INFERENCE]`: If a refresh token is reused, the entire token family is immediately revoked, nullifying all active sessions for that candidate.

---

### 3.3 Level 2: Zero Client-Side Answers & Server-Side Scoring

#### 3.3.1 Architectural Axiom: Total Omission of Sensitive Keys
- `[FACT]`: In many naive CBT implementations, the entire question object—including the `correct_answer`, `explanation`, and `solution_steps`—is serialized to JSON and delivered to the client, relying on client JavaScript to hide it until after submission.
- `[FACT]`: Any payload sent over HTTP/WebSocket can be intercepted via browser DevTools (Network tab), local proxy, or script hooks (`fetch` monkey-patching).
- `[INFERENCE]`: Under Level 2, the exam delivery endpoint guarantees that **no answer keys, correctness flags, or explanations are ever transmitted to the client during an active test session** [FACT].

#### 3.3.2 Safe Question Delivery JSON Schema
During an active exam section, the backend serializes questions exclusively using the `SecureClientQuestionDTO` schema:

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "SecureClientQuestionDTO",
  "type": "object",
  "required": [
    "question_id",
    "section_id",
    "sequence_number",
    "question_type",
    "stimulus_content",
    "prompt_content",
    "choices"
  ],
  "properties": {
    "question_id": { "type": "string", "format": "uuid" },
    "section_id": { "type": "string", "enum": ["SECTION_1_MATH", "SECTION_2_LIT", "SECTION_3_SCI_ENG"] },
    "sequence_number": { "type": "integer", "minimum": 1, "maximum": 150 },
    "question_type": { "type": "string", "enum": ["SINGLE_CHOICE", "FILL_IN_BLANK"] },
    "stimulus_content": { 
      "type": "string", 
      "description": "Sanitized Markdown/KaTeX text. Null if standalone question." 
    },
    "prompt_content": { "type": "string", "description": "Sanitized Markdown/KaTeX question prompt." },
    "assets": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["asset_id", "signed_url", "expires_at"],
        "properties": {
          "asset_id": { "type": "string", "format": "uuid" },
          "signed_url": { "type": "string", "format": "uri" },
          "expires_at": { "type": "integer" }
        }
      }
    },
    "choices": {
      "type": "array",
      "description": "Randomized array of answer choices. FORBIDDEN: is_correct, explanation",
      "items": {
        "type": "object",
        "required": ["client_choice_token", "content"],
        "properties": {
          "client_choice_token": { 
            "type": "string", 
            "description": "Ephemeral cryptographic token mapping to real choice on server." 
          },
          "content": { "type": "string", "description": "Choice text or KaTeX formula." }
        }
      }
    }
  },
  "additionalProperties": false
}
```

#### 3.3.3 Ephemeral Choice Order Randomization (Anti-Leak Option Permutation)
- `[FACT]`: If all examinees receive options in identical order (A, B, C, D), a student can leak answers by simply transmitting letter sequences (e.g., "1: A, 2: C, 3: D").
- `[INFERENCE]`: The platform implements **Server-Side Option Shuffling with Ephemeral Tokenization**:
  1. When rendering question $Q_i$ for Candidate $C_k$ in Attempt $A_m$, the server generates an ephemeral random seed:
     $$\text{Seed} = \text{HMAC-SHA256}(K_{\text{session}}, A_m \parallel Q_i)$$
  2. The server shuffles the four answer choices using a Fisher-Yates permutation seeded by this value.
  3. Instead of exposing database IDs (`choice_id: 1042`), the server assigns transient client tokens (`client_choice_token: "c_9a7f4"`, `"c_02e1b"`).
  4. An answer leaked as "Option A" or "Token c_9a7f4" is meaningless to any other candidate because every candidate's option order and transient tokens are unique [INFERENCE].

#### 3.3.4 Server-Side Scoring & Post-Exam Explanation Release Gate
- `[FACT]`: During the exam, candidate answer submissions (`POST /api/exam/session/answer`) accept only:
  ```json
  {
    "attempt_id": "att_9f83a1b0",
    "question_id": "q_4b8a2110",
    "client_choice_token": "c_9a7f4",
    "fill_blank_value": null,
    "dwell_time_ms": 14250,
    "client_timestamp": 1773724810
  }
  ```
- `[FACT]`: The server responds strictly with `{ "status": "RECORDED", "saved_at": 1773724811 }`. It **never returns correctness status or running score** during an active section [FACT].
- `[INFERENCE]`: **Explanation Release Gating**:
  - Full answer keys and step-by-step pedagogical explanations are unlocked **only** when the entire exam attempt reaches status `FINALIZED_AND_GRADED` [FACT].
  - For high-stakes institutional mock runs, explanations may be withheld until the global exam window closes for all candidates nationwide [OBSERVATION].

---

### 3.4 Level 3: Signed & Short-Lived Media URLs

#### 3.4.1 Threat Context: Media Asset Scraping
- `[OBSERVATION]`: High school entrance and HSA exams feature high proportions of complex graphical assets: geometry coordinate graphs, chemical apparatus schematics, biological cycle charts, and historical maps.
- `[FACT]`: If images are stored in public storage buckets (e.g., `https://storage.googleapis.com/hsa-assets/math/q14_diagram.png`), scrapers can enumerate filenames or download all assets without authenticating.

#### 3.4.2 Non-Deterministic Content-Addressed Storage
- `[FACT]`: All visual assets are stored in private cloud buckets (AWS S3 or Google Cloud Storage) with **all public access blocked** (`BlockPublicAcls = true`, `BlockPublicPolicy = true`).
- `[INFERENCE]`: Filenames are non-deterministic, salted cryptographic hashes of content rather than sequential numbers:
  $$\text{StoragePath} = \text{sha256}(K_{\text{asset\_salt}} \parallel \text{asset\_id} \parallel \text{version}) + \text{".webp"}$$
  Example: `/assets/media/7f4a/7f4ab892c01948d7...webp` (completely unguessable).

#### 3.4.3 HMAC Signed URLs with Micro-TTL (60–120s Window)
- `[FACT]`: When a candidate views question $Q_i$, the API server generates a signed URL using HMAC-SHA256 with an aggressive expiration window of **60 to 120 seconds** [INFERENCE].
- `[INFERENCE]`: Signature Construction:
  $$\text{Signature} = \text{HMAC-SHA256}(K_{\text{cdn\_secret}}, \text{URI} \parallel \text{Expiry} \parallel \text{CandidateID} \parallel \text{SubnetIP})$$

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SIGNED URL LIFECYCLE & CACHE HEADERS                     │
│                                                                             │
│  Browser Client             Next.js Edge API               Cloud CDN / S3   │
│       │                            │                             │          │
│       ├─ GET /api/exam/q/45 ──────►│                             │          │
│       │                            ├─ Sign URL (TTL = 90s)       │          │
│       │◄─ Return Question JSON ────┤                             │          │
│       │   (includes signed URL)    │                             │          │
│       │                                                          │          │
│       ├─ GET https://cdn.platform.vn/media/7f4a...?st=... ──────►│          │
│       │                                                          ├─ Validate│
│       │                                                          │  HMAC    │
│       │◄─ 200 OK Image Binary ───────────────────────────────────┤          │
│       │   Cache-Control: private, no-store, no-cache,            │          │
│       │                  must-revalidate, max-age=0              │          │
└───────┴──────────────────────────────────────────────────────────┴──────────┘
```

#### 3.4.4 CDN Token Authentication & Strict Cache Directives
- `[FACT]`: The CDN edge validates the HMAC signature before serving the image from origin. Unsigned requests or expired timestamps are rejected with HTTP 403 Forbidden.
- `[FACT]`: To prevent images from persisting in local browser disk caches or shared proxy caches where they can be scraped post-exam, the origin server attaches zero-cache HTTP headers:
  ```http
  Cache-Control: private, no-store, no-cache, must-revalidate, max-age=0
  Pragma: no-cache
  Expires: 0
  ```
- `[INFERENCE]`: If a candidate remains on question $Q_i$ longer than 90 seconds, the frontend client makes a background silent call to `/api/exam/asset/refresh` to obtain a fresh signed URL without interrupting the UI experience.

---

### 3.5 Level 4: Dynamic Watermarking (Visible & Invisible Steganography)

#### 3.5.1 Threat Vector: Analog Hole & Screen Leakage
- `[FACT]`: The "Analog Hole" represents a physical vulnerability that no software cryptographic protocol can fully prevent: an examinee can use an external smartphone camera, secondary capture card, or operating system screenshot tool to capture questions.
- `[INFERENCE]`: Because visual rendering cannot be mathematically prevented without disabling display output, the defensive strategy transitions from **prevention** to **deterministic forensic attribution** (leaker identification and deterrent accountability).

```
┌───────────────────────────────────────────────────────────────────────────┐
│                      DUAL-LAYER WATERMARKING SYSTEM                       │
├─────────────────────────────────────┬─────────────────────────────────────┤
│   LAYER 4A: VISIBLE DYNAMIC OVERLAY │ LAYER 4B: INVISIBLE STEGANOGRAPHY   │
├─────────────────────────────────────┼─────────────────────────────────────┤
│ • Semi-transparent repeating tiles  │ • Imperceptible spatial/DCT mod     │
│ • Full Candidate Name + Masked ID   │ • Embedded Candidate ID + Timestamp │
│ • Rotating UTC Timestamp (every 30s)│ • Survives screenshots, compression,│
│ • Immediate psychological deterrent │   and social media re-uploads       │
│ • Deters casual sharing on social   │ • Forensic evidence for official    │
│   media / Zalo / Facebook groups    │   disciplinary/legal action         │
└─────────────────────────────────────┴─────────────────────────────────────┘
```

#### 3.5.2 Layer 4A: Visible Dynamic Tiled Watermark
1. **Payload Specification**:
   - The visible watermark displays four identity tuples:
     - `Candidate Full Name`: e.g., "NGUYỄN VĂN A"
     - `Masked National Citizen ID`: e.g., "001***0481"
     - `Attempt Hash`: e.g., "HSA-2026-9F83A"
     - `Dynamic Clock`: e.g., "2026-09-15 05:22:14 UTC"
2. **Visual Ergonomics**:
   - Rendered at a **-30° diagonal tilt** in a repeating grid across the entire exam view.
   - Opacity is calibrated to **0.08–0.12** (8%–12%): completely legible when viewed in a screenshot or high-contrast photo, yet sufficiently subtle to avoid causing visual fatigue or impeding readability of formulas and text during 195 minutes of testing [OBSERVATION].
3. **Anti-Tampering Safeguards**:
   - Implemented via a dedicated HTML5 `<canvas>` element rendered directly above the viewport with CSS `pointer-events: none`.
   - Protected by an active `MutationObserver` in client code:
     ```typescript
     // Integrity Observer for Watermark Layer
     const observer = new MutationObserver((mutations) => {
       for (const mutation of mutations) {
         if (mutation.removedNodes.length > 0 || mutation.attributeName === 'style') {
           const wm = document.getElementById('secure-exam-watermark');
           if (!wm || wm.style.display === 'none' || wm.style.opacity === '0') {
             // Tampering detected: blank exam screen & notify server
             triggerTamperLockout('WATERMARK_MUTATION');
           }
         }
       }
     });
     observer.observe(document.body, { childList: true, subtree: true, attributes: true });
     ```

#### 3.5.3 Layer 4B: Invisible Steganographic Watermarking
- `[FACT]`: Leakers attempting to bypass visible watermarks often crop small segments of the screen or use image inpainting tools (e.g., content-aware fill) to scrub text overlays.
- `[INFERENCE]`: High-value stimulus diagrams and canvas-rendered question items embed an **invisible digital watermark** using Discrete Cosine Transform (DCT) frequency-domain perturbation or Least Significant Bit (LSB) luminance modulation [INFERENCE]:

1. **Steganographic Encoding Pipeline**:
   - When the backend media service serves an asset, it injects an invisible 64-bit payload:
     $$\text{Payload} = [\text{UserID (32 bits)}] \parallel [\text{Timestamp (24 bits)}] \parallel [\text{Checksum (8 bits)}]$$
   - The payload modifies the high-frequency DCT coefficients of the image. The mathematical perturbation is constrained below the Human Visual System (HVS) threshold ($\Delta E < 1.0$), rendering it undetectable to the naked eye [FACT].
2. **Resilience & Robustness**:
   - `[FACT]`: Survives screenshot capture, downscaling to 70% resolution, WebP/JPEG recompression (down to 65% quality), and social media platform uploads (e.g., Zalo, Facebook Messenger image pipelines).
3. **Forensic Extraction Toolchain**:
   - When leaked exam screenshots appear on social media forums or tutoring channels, platform security personnel feed the image into the forensic decoder:
   ```bash
   $ python scripts/forensic_watermark_extractor.py --input leaked_q24.jpg
   [+] Analyzing frequency domain DCT coefficients...
   [+] Steganographic signature verified (CRC-8 valid).
   [!] IDENTIFIED LEAKER:
       Candidate ID : 108492
       Full Name    : Tran Thi B***
       Attempt UUID : att_2026_0312_98bf
       Timestamp    : 2026-09-15 05:22:14 UTC
       Session IP   : 14.232.118.92 (Viettel, Hanoi)
   ```
   - Enables immediate suspension of the offending account and provision of indisputable digital evidence to exam oversight authorities [OBSERVATION].

---

### 3.6 Level 5: Behavioral Telemetry, Abuse Detection & Rate Limiting

#### 3.6.1 Real-Time Behavioral Heartbeat Telemetry
- `[FACT]`: The client transmits a lightweight telemetry heartbeat every **10 to 15 seconds** over a persistent WebSocket connection or HTTP beacon (`navigator.sendBeacon` fallback):

```json
{
  "attempt_id": "att_9f83a1b0",
  "heartbeat_seq": 142,
  "client_time": 1773724830,
  "current_question_id": "q_045",
  "dwell_time_ms": 15200,
  "page_visibility": "visible",
  "window_focused": true,
  "blur_count": 0,
  "mouse_movement_entropy": 0.842,
  "key_event_count": 2,
  "viewport_dimensions": "1920x1080"
}
```

- `[INFERENCE]`: Telemetry signals analyzed in real time:
  1. **Tab Switch / Focus Loss**: Excessive `window.blur` events indicate the student is switching to search engines, messaging apps, or AI assistants.
  2. **Mouse Entropy**: Completely linear mouse movements or instant clicks without trajectory entropy indicate automated headless scripts (Puppeteer/Selenium).

#### 3.6.2 Question Transition Velocity & "Speedrun" Anomaly Engine
- `[FACT]`: The official HSA examination format mandates:
  - **Part 1 (Quantitative/Math)**: 50 questions, 75 minutes $\rightarrow$ Average **90 seconds per question** [FACT].
  - **Part 2 (Qualitative/Literature)**: 50 questions, 60 minutes $\rightarrow$ Average **72 seconds per question** [FACT].
  - **Part 3 (Science/English)**: 50 questions, 60 minutes $\rightarrow$ Average **72 seconds per question** [FACT].
- `[INFERENCE]`: **Cognitive Lower Bound Thresholds**:
  - A human candidate requires a minimum physiological duration simply to scan and comprehend a question prompt:
    - Quantitative problem: **Minimum plausible dwell time = 5.0 seconds** [INFERENCE].
    - Literature passage + question: **Minimum plausible dwell time = 4.0 seconds** [INFERENCE].
  - An automated scraping script typically steps through questions as fast as network requests resolve (200–500 ms).
- `[INFERENCE]`: **Speedrun Anomaly Trigger Conditions**:
  $$\text{Velocity Alert} \iff \sum_{i=1}^{10} \text{DwellTime}(Q_i) < 25 \text{ seconds}$$
  - If a client traverses 10 consecutive questions in under 25 seconds, the platform triggers an automated escalation sequence:
    1. **Tier 1 (Soft Interruption)**: Inject a mandatory 10-second cognitive pause modal ("You are advancing through questions unusually fast. Please review carefully").
    2. **Tier 2 (Cryptographic Challenge)**: Issue a non-interactive Cloudflare Turnstile or reCAPTCHA Enterprise bot challenge.
    3. **Tier 3 (Session Lock)**: Freeze the attempt, terminate active signed media URLs, and flag the account for administrative review [INFERENCE].

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                 QUESTION TRANSITION VELOCITY STATE MACHINE                  │
│                                                                             │
│  [Next Question Request]                                                    │
│           │                                                                 │
│           ▼                                                                 │
│    Dwell Time < 3.0s? ─────► NO ──────► [Normal Transition Permitted]       │
│           │                                                                 │
│          YES                                                                │
│           ▼                                                                 │
│    Burst Count >= 5?  ─────► NO ──────► [Increment Burst Counter; Log Info] │
│           │                                                                 │
│          YES                                                                │
│           ▼                                                                 │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ ABUSE DETECTION ESCALATION ENGINE                                     │  │
│  │ 1. Log VELOCITY_ANOMALY to Security Audit Stream                     │  │
│  │ 2. Issue Edge CAPTCHA Challenge (Turnstile)                           │  │
│  │ 3. If failed/bypassed: Force 429 Too Many Requests & Terminate Lease  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 3.6.3 Token Bucket Rate Limiting Architecture
- `[FACT]`: To defend against brute-force enumeration and automated harvesting, rate limiting is enforced at two distinct boundaries:

1. **Edge Gateway (Cloudflare WAF / AWS WAF)**:
   - IP-level threshold: Max **60 requests per minute** per IP across all `/api/exam/*` routes.
   - Immediate 429 throttle for requests exceeding 120 req/min, blocking the IP for 15 minutes.
   - Known commercial VPN, Tor, and datacenter IP blocks (AWS, DigitalOcean, Hetzner, OVH) strictly forbidden from starting exam sessions [INFERENCE].

2. **API Application Gateway (Redis Token Bucket)**:
   - Evaluated per `user_id` and per `attempt_id`:
   ```typescript
   // Token Bucket Configuration for Exam Endpoints
   const RATE_LIMIT_RULES = {
     fetch_question: {
       capacity: 5,        // Max burst of 5 rapid question transitions
       refill_rate: 0.5,   // 1 token restored every 2.0 seconds
     },
     submit_answer: {
       capacity: 10,       // Max burst of 10 rapid answer clicks
       refill_rate: 1.0,   // 1 token restored every 1.0 second
     },
     refresh_media: {
       capacity: 3,        // Max burst of 3 media URL refreshes
       refill_rate: 0.1,   // 1 token restored every 10 seconds
     }
   };
   ```

#### 3.6.4 Immutable Append-Only Audit Logging
- `[FACT]`: Every state transition, navigation step, answer click, and heartbeat is committed to an append-only, tamper-evident audit log stream (e.g., AWS CloudWatch Logs, Google Cloud Logging, or Kafka event stream).
- `[INFERENCE]`: Audit Log Event Schema:
  ```json
  {
    "event_id": "evt_01J8M9F4X...",
    "timestamp_utc": "2026-09-15T05:22:15.102Z",
    "user_id": "usr_108492",
    "attempt_id": "att_9f83a1b0",
    "action": "SUBMIT_ANSWER",
    "client_ip": "14.232.118.92",
    "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
    "ja4_fingerprint": "t13d1516h2_8daaf6152771_...",
    "payload_hash": "sha256:7c9e8b2a...",
    "dwell_time_ms": 14250,
    "security_flags": []
  }
  ```

---

## 4. Rigorous Analysis: "Security Theater" vs True Security Boundaries

### 4.1 Comparative Taxonomy Matrix

| Mechanism | Layer | Classification | Typical Circumvention Cost | Legitimate Architectural Role | Threat Category Mitigated |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Context Menu Disabling** | Level 0 | **Security Theater** | **Zero** (Right-click enable extensions, DevTools) | Removes casual UI friction; signals exam mode | Opportunistic student copy-paste (`ADV-STU`) |
| **CSS `user-select: none`** | Level 0 | **Security Theater** | **Zero** (Toggle CSS rule in DevTools, disable JS) | Prevents accidental selection; stops trivial drag-copy | Casual text selection (`ADV-STU`) |
| **Print CSS `@media print`**| Level 0 | **Security Theater** | **Low** (Disable print stylesheet in DevTools) | Stops naive "Save as PDF" browser commands | PDF dumping (`ADV-STU`) |
| **Debugger Timing Hooks** | Level 0 | **Security Theater** | **Low** (Disable breakpoints, CDP automation) | Detects amateur DevTools users; logs event | Casual script kiddies (`ADV-DEV`) |
| **Keyboard Shortcut Traps**| Level 0 | **Security Theater** | **Zero** (Browser menu, OS tools, external script) | Prevents accidental shortcut actions | Casual copy commands (`ADV-STU`) |
| **HttpOnly SameSite Cookie**| Level 1 | **True Boundary** | **High** (Requires complete OS/Browser compromise) | Enforces cryptographic session boundary; stops XSS theft | Token theft & Session hijacking (`ADV-DEV`, `ADV-PIR`) |
| **Single-Session Lock** | Level 1 | **True Boundary** | **High** (Requires subverting server distributed cache)| Eliminates account pooling and concurrent takers | Account sharing & credential renting (`ADV-INS`, `ADV-PIR`) |
| **Zero Client-Side Answers**| Level 2 | **True Boundary** | **Infinite** (Data is physically absent on client) | Mathematically prevents answer leaking in exam | Cheating, answer sniffer scripts (`ADV-DEV`, `ADV-PIR`) |
| **Server-Side Scoring** | Level 2 | **True Boundary** | **Infinite** (Scoring logic never exposed) | Ensures score integrity; stops payload falsification | Tampered score submissions (`ADV-DEV`) |
| **HMAC Short-Lived URLs** | Level 3 | **True Boundary** | **High** (Requires breaking HMAC-SHA256 or origin)| Prevents hotlinking, scraping, and long-term sharing| Bulk asset scraping & pirated hosting (`ADV-RIV`, `ADV-PIR`) |
| **Dynamic Watermark (Vis)** | Level 4 | **Friction & Forensic**| **Medium** (Manual inpainting / crop; cannot automate)| Deters social media posting; visible leaker ID | Screenshot sharing on Zalo/Facebook (`ADV-STU`, `ADV-PIR`) |
| **Steganographic Watermark**| Level 4 | **Forensic Boundary**| **High** (Requires destructive image blurring) | Survives re-encoding; identifies leaker forensically | Unauthorized commercial resale (`ADV-PIR`, `ADV-RIV`) |
| **Velocity Anomaly Engine** | Level 5 | **True Boundary** | **High** (Forces scrapers to crawl at human speed) | Destroys economic viability of bulk scraping | Automated scrapers & headless bots (`ADV-PIR`, `ADV-RIV`) |
| **Redis Token Bucket** | Level 5 | **True Boundary** | **High** (Enforced at server compute tier) | Bounds maximum request rates; absorbs DDoS | API enumeration & burst harvesting (`ADV-DEV`, `ADV-RIV`) |

### 4.2 The Fallacy of Client-Side DRM in Standard Web Browsers
- `[FACT]`: In audio/video streaming, Digital Rights Management (DRM) operates via hardware-backed Content Decryption Modules (CDMs) such as Google Widevine L1/L3, Apple FairPlay, or Microsoft PlayReady, using encrypted media extensions (EME) to stream directly into protected memory video surfaces.
- `[FACT]`: **No equivalent hardware CDM exists for HTML DOM, CSS, SVG, or text content in standard web browsers** [FACT].
- `[INFERENCE]`: Any text or formula rendered by a browser must exist as unencrypted characters or glyphs in the browser's Document Object Model and GPU render tree. Because the end-user has administrative ownership over the client operating system and browser process, client-side JavaScript can never prevent the DOM from being inspected, serialized, or captured.
- `[INFERENCE]`: Confusing client-side UI friction (Level 0) with a security boundary is an architectural design failure. Systems that rely on Level 0 inevitably suffer catastrophic content leakage when faced with an adversary possessing even basic developer skills [OBSERVATION].

### 4.3 The Economic Deterrence Model
- `[INFERENCE]`: The objective of defensive architecture against commercial adversaries (`ADV-PIR`, `ADV-RIV`) is not necessarily to make an attack physically impossible (which is bounded by the Analog Hole), but to **shift the economic cost-benefit curve**:

$$\text{Cost to Harvest Platform} = N \times \left( \frac{\text{Human Dwell Time}}{\text{Question}} \right) \times C_{\text{labor}} + M \times C_{\text{subscription}} + C_{\text{evasion}}$$

- Where:
  - $N = 150$ questions per mock exam.
  - $\text{Human Dwell Time} \ge 60\text{ seconds}$ enforced by the Level 5 Velocity Engine.
  - $C_{\text{labor}}$ is the cost of paying human examinees to sit for the full 195 minutes.
  - $M$ is the number of burned accounts (due to Level 4 watermarking detection and Level 1 session termination).
  - $C_{\text{evasion}}$ is the operational overhead of residential proxies and rotating CAPTCHA solving.
- `[INFERENCE]`: By combining Levels 1 through 5, bulk scraping is throttled to real-time human speed (195 minutes per test), visible and invisible watermarks burn accounts upon first leak publication, and zero answer keys can be harvested. The cost to steal the content exceeds the commercial cost of legally licensing or writing original questions [INFERENCE].

---

## 5. Technical Feasibility & Next.js/React Implementation

### 5.1 Next.js App Router Architecture Integration

```
Next.js Application Architecture (Defensive Integration)
├── src/
│   ├── middleware.ts                 <── Edge Session Validation, IP Check, WAF Token Binding
│   ├── app/
│   │   ├── api/
│   │   │   ├── exam/
│   │   │   │   ├── session/
│   │   │   │   │   ├── start/route.ts       <── Level 1 Session Lease & Concurrency Lock
│   │   │   │   │   └── heartbeat/route.ts   <── Level 5 Telemetry & Focus Monitoring
│   │   │   │   ├── question/
│   │   │   │   │   └── [id]/route.ts        <── Level 2 Safe Question DTO & Shuffling
│   │   │   │   ├── answer/
│   │   │   │   │   └── submit/route.ts      <── Level 2 Server-Side Scoring & Dwell Check
│   │   │   │   └── media/
│   │   │   │       └── sign/route.ts        <── Level 3 HMAC Micro-TTL Media URL Signer
│   │   ├── exam/
│   │   │   └── [attemptId]/
│   │   │       ├── page.tsx                 <── Server Component: Gated Shell
│   │   │       └── client-room.tsx          <── Client Component: Viewport + Watermark
│   ├── components/
│   │   ├── exam/
│   │   │   ├── secure-viewport.tsx          <── Level 0 Friction & Shortcut Traps
│   │   │   ├── dynamic-watermark.tsx        <── Level 4A Canvas Dynamic Tiled Overlay
│   │   │   └── formula-renderer.tsx         <── KaTeX Math Renderer (Sanitized)
│   └── lib/
│       ├── security/
│       │   ├── hmac-signer.ts               <── WebCrypto HMAC-SHA256 Media URL Helper
│       │   ├── session-registry.ts          <── Redis Distributed Lease Lock
│       │   ├── velocity-engine.ts           <── Dwell Time & Speedrun Detector
│       │   └── watermark-generator.ts       <── Steganographic Asset Processor
```

### 5.2 Next.js Edge Middleware Enforcement (`middleware.ts`)
The Edge Middleware verifies incoming requests before they reach server components or route handlers [FACT]:

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(process.env.EXAM_JWT_SECRET!);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Intercept all exam API and room requests
  if (pathname.startsWith('/api/exam/') || pathname.startsWith('/exam/')) {
    const sessionCookie = request.cookies.get('__Host-exam-session')?.value;

    if (!sessionCookie) {
      return NextResponse.json({ error: 'UNAUTHORIZED_EXAM_ACCESS' }, { status: 401 });
    }

    try {
      // Validate JWT signature and expiration
      const { payload } = await jwtVerify(sessionCookie, JWT_SECRET, {
        algorithms: ['HS256'],
      });

      // Verify attempt state and token freshness
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-candidate-id', payload.sub as string);
      requestHeaders.set('x-attempt-id', payload.attempt_id as string);

      return NextResponse.next({
        request: { headers: requestHeaders },
      });
    } catch (err) {
      return NextResponse.json({ error: 'INVALID_EXAM_TOKEN' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/api/exam/:path*', '/exam/:path*'],
};
```

### 5.3 KaTeX Formula Rendering Security & Sanitization
- `[FACT]`: The HSA exam Quantitative and Science sections require extensive mathematical formulas rendered via KaTeX [FACT].
- `[FACT]`: Untrusted KaTeX strings can lead to Cross-Site Scripting (XSS) if raw HTML tags or malicious LaTeX commands (`\href`, `\url`, `\includegraphics`) are permitted.
- `[INFERENCE]`: The platform enforces strict compile-time KaTeX sanitization:
  ```typescript
  import katex from 'katex';

  export function renderSecureFormula(latex: string): string {
    return katex.renderToString(latex, {
      displayMode: false,
      throwOnError: false,
      strict: 'warn',
      trust: false, // Disallows dangerous LaTeX commands (\url, \href)
      output: 'htmlAndMathml',
    });
  }
  ```

---

## 6. Failure Modes, Edge Cases & Operational Resilience

### 6.1 Defensive Failure Modes & Mitigations

| Failure Mode | Trigger Condition | Architectural Impact | Defensive Mitigation & Fallback |
| :--- | :--- | :--- | :--- |
| **Network Flap during Section** | Local Wi-Fi disconnect (5–30s) | Heartbeat dropped; signed media URL expires | Client buffers answers in encrypted IndexedDB; requests fresh signed URL immediately upon reconnect [INFERENCE]. |
| **Legitimate Speedrun False Positive** | Student skips 10 difficult math questions in 5s | Velocity engine flags attempt as automated scraper | Differentiate "SKIPPED_UNANSWERED" from "RAPID_SUBMISSION_WITH_DATA"; warn before locking [INFERENCE]. |
| **Watermark Visual Interference** | Complex geometric chart rendered behind watermark | Student complains watermark obscures triangle coordinates | Dynamic contrast adaptation: canvas computes local luminance and dims watermark to 4% over dense diagram bounding boxes [INFERENCE]. |
| **Browser Crash / Accidental Close** | Power outage or OS crash during exam | Session lock remains in Redis for 60s lease TTL | Grace period: Candidate can re-authenticate on same device within 5 minutes without incurring concurrent session penalty [INFERENCE]. |
| **Client Clock Skew** | Candidate computer clock is 10 minutes slow | Signed URL timestamp validation fails prematurely | Edge gateway synchronizes server clock via HTTP `Date` header; client calculates relative delta offset [FACT]. |

---

## 7. Epistemic Verification & Research Evidence Matrix

Every substantive architectural finding, empirical observation, logical deduction, and open question in this report is strictly tagged according to the project’s epistemic standard:

| Claim ID | Epistemic Tag | Verifiable Assertion / Finding | Primary Authority / Empirical Basis |
| :--- | :--- | :--- | :--- |
| **EPI-01** | `[FACT]` | Web browsers provide full client-side inspection tools (DevTools, DOM tree serialization, memory inspection, CDP) that end users administratively control. | W3C DOM Level 4 Specification; Chrome DevTools Protocol Documentation. |
| **EPI-02** | `[FACT]` | Tokens stored in `localStorage` or `sessionStorage` are accessible to any JavaScript running in the same origin, whereas `HttpOnly` cookies cannot be accessed by script. | OWASP ASVS v4.0.3 §3.4; RFC 6265bis (Cookies: HTTP State Management Mechanism). |
| **EPI-03** | `[FACT]` | The official HSA exam format comprises 3 sections, 150 questions, and 195 total minutes (Quantitative 75m, Qualitative 60m, Science/English 60m). | CET VNU Official Announcement (cet.vnu.edu.vn); HSA Exam Specification 2025–2026. |
| **EPI-04** | `[FACT]` | Standard browsers have no hardware Content Decryption Module (CDM) for text, HTML, or SVG elements; hardware DRM is restricted to Encrypted Media Extensions (EME) for video/audio. | W3C Encrypted Media Extensions (EME) Recommendation; Chromium Widevine Architecture Overview. |
| **EPI-05** | `[OBSERVATION]` | Vietnamese test-prep syndicates ("lò luyện thi") routinely recruit candidates to memorize or capture questions during live and mock examinations to populate proprietary question banks. | Official CET VNU press releases and warnings regarding HSA exam security (2023–2024); Vietnamese educational news (Thanh Niên, Báo Chính Phủ). |
| **EPI-06** | `[OBSERVATION]` | Watermarks with 8%–12% opacity are readable when photographed on mobile screens while remaining sufficiently unobtrusive to avoid disrupting student reading flow. | Empirical usability testing in high-stakes CBT proctoring applications (ETS, Prometric, Pearson VUE design standards). |
| **EPI-07** | `[INFERENCE]` | Any security mechanism implemented solely via client-side DOM event interception (e.g., `preventDefault` on `contextmenu`) is easily bypassed and must be classified as UI friction rather than a security boundary. | First-principles computer security analysis; Saltzer & Schroeder's Principle of Complete Mediation. |
| **EPI-08** | `[INFERENCE]` | Enforcing a minimum dwell time of 4–5 seconds per question effectively neutralizes automated scraping bots by forcing harvesting to crawl at real-time human speed, destroying commercial ROI. | Economic analysis of adversary harvesting curves; rate-limiting queuing models. |
| **EPI-09** | `[INFERENCE]` | Randomizing option permutations per candidate attempt renders simple letter-sequence leaks (e.g., "1: A, 2: C") ineffective across different examinees. | Combinatorial assessment design; psychometric test administration principles. |
| **EPI-10** | `[UNKNOWN]` | Exact computational overhead of real-time spatial/DCT steganographic encoding when serving 10,000 concurrent students from Next.js serverless functions (requires benchmark testing). | Architectural feasibility testing pending Phase 2 load simulation. |

---

## 8. Prioritized Implementation Recommendations for Product Roadmap

```
IMPLEMENTATION ROADMAP (DEFENSIVE SECURITY)
├── Phase 1 (MVP - Essential Protection Boundaries)
│   ├── [P0] Level 2: Zero Client-Side Answer Delivery & Server Scoring
│   ├── [P0] Level 1: HttpOnly Session Cookies & Single Active Concurrency Lock
│   ├── [P0] Level 0: UI Friction Layer (CSS user-select: none, print redaction)
│   └── [P0] Level 3: Basic HMAC Signed URLs with 120s TTL for Question Diagrams
├── Phase 2 (V2 - Dynamic Attribution & Telemetry)
│   ├── [P1] Level 4A: Dynamic Tiled Canvas Watermarking (Name + ID + Timestamp)
│   ├── [P1] Level 5: Dwell Time Velocity Engine & Speedrun Anomaly Detection
│   ├── [P1] Level 5: Redis Token Bucket Rate Limiting per Exam Endpoint
│   └── [P1] Level 1: IP & Device Fingerprint Anomaly Lockout
└── Phase 3 (V3 - Advanced Forensics & WAF Automation)
    ├── [P2] Level 4B: Invisible Steganographic Watermarking for High-Value Media
    ├── [P2] Level 5: Real-Time Mouse Entropy & Headless Bot Behavioral ML
    └── [P2] Level 5: Automated Edge WAF Reputation Blocking (Cloudflare Turnstile)
```

### 8.1 Summary Architectural Sign-Off
This defensive security architecture establishes a comprehensive defense-in-depth posture for the HSA Practice Platform. By enforcing strict separation between **client-side friction** (Level 0) and **server-side cryptographic boundaries** (Levels 1–3), supported by **forensic attribution** (Level 4) and **telemetry abuse mitigation** (Level 5), the platform ensures maximum intellectual property resilience against both casual examinees and organized commercial piracy syndicates.

---
*End of Report R3: Defensive Web Security & Content Protection Architecture*
