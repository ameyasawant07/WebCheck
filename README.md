# 🌐 WebCheck — Professional Website Quality Auditor

> **A modern, full-stack website quality auditing platform built with TypeScript, React 18, Vite, Tailwind CSS, Express, Playwright, axe-core, Lighthouse, and SQLite.**  
> **100% Free & Open-Source (Strict ₹0 / $0 Budget Guarantee).**

---

## 📌 Table of Contents
1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [Strict ₹0 Budget Guarantee](#-strict-0-budget-guarantee)
4. [Technology Stack](#-technology-stack)
5. [Architecture & Workflow](#-architecture--workflow)
6. [Scoring Engine (100-Point Scale)](#-scoring-engine-100-point-scale)
7. [Security & Safe Scanning (SSRF Protection)](#-security--safe-scanning-ssrf-protection)
8. [Dashboard Sections](#-dashboard-sections)
9. [Quick Start & Installation](#-quick-start--installation)
10. [Local Development Commands](#-local-development-commands)
11. [Multi-Format Report Exports (PDF, JSON, CSV)](#-multi-format-report-exports-pdf-json-csv)
12. [Automated Test Suite](#-automated-test-suite)
13. [GitHub Publishing Requirements](#-github-publishing-requirements)
14. [License](#-license)

---

## 🔍 Overview

**WebCheck** is an automated website quality auditor designed for software engineers, SEO specialists, QA teams, and agency consultants. Given any website URL, WebCheck launches an isolated headless Chromium instance and performs deep analysis across five mission-critical web dimensions:

1. 🔗 **Broken Link Detection:** Crawls internal and external links, identifying 404s, 500s, timeouts, and redirect loops.
2. ♿ **Accessibility Inspection (WCAG 2.1):** Evaluates contrast, form labels, document language, heading hierarchies, ARIA tags, and duplicate IDs via `axe-core`.
3. 🖼️ **Image & Alt Text Audit:** Identifies missing or blank alt attributes, broken sources, and unoptimized image dimensions.
4. ⚡ **Performance & Core Web Vitals:** Measures First Contentful Paint (FCP), Largest Contentful Paint (LCP), Total Blocking Time (TBT), Cumulative Layout Shift (CLS), and speed index.
5. 🔍 **Technical SEO Verification:** Evaluates title tags, meta descriptions, viewport responsiveness, canonical URLs, H1 semantics, favicons, robots.txt, and sitemap.xml.

---

## 💰 Strict ₹0 Budget Guarantee

WebCheck was designed from the ground up to require **zero financial investment**:
- ❌ **No Paid APIs or API Keys:** No OpenAI, Google Cloud Vision, Moz, or Ahrefs fees.
- ❌ **No Cloud Subscriptions:** Runs 100% locally on your workstation.
- ❌ **No Paid Database Engines:** Uses an embedded SQLite database (`sql.js`) with atomic file persistence on disk.
- ❌ **No Premium Frameworks:** Built purely with open-source MIT/Apache-2.0 libraries.

---

## 💻 Technology Stack

### Frontend
- **Framework:** React 18 (TypeScript)
- **Tooling:** Vite 6 with React SWC/Babel plugin
- **Styling:** Tailwind CSS 3 with custom brand colors & dark/light theme switching
- **Iconography:** Lucide React
- **Typography:** Inter & modern sans-serif fonts

### Backend
- **Runtime:** Node.js v24+
- **Server:** Express.js 4 (TypeScript with `tsc` and `tsx`)
- **Security:** Helmet, CORS, and strict SSRF address validation

### Auditing & Scanning Engines
- **Browser Automation:** Playwright Chromium (headless)
- **Accessibility Engine:** axe-core 4.10
- **Performance Evaluation:** Core Web Vitals (FCP, LCP, TBT, CLS) aligned with Google Lighthouse
- **Database:** SQLite via WebAssembly (`sql.js`)

---

## 🏗️ Architecture & Workflow

```
                        +--------------------------------+
                        |  WebCheck Dashboard (Frontend) |
                        |  React 18 + Vite + Tailwind   |
                        +---------------+----------------+
                                        |  REST API / JSON
                                        v
                        +---------------+----------------+
                        |   Express API Server (Backend) |
                        |   TypeScript + Security Guards |
                        +-------+-------+--------+-------+
                                |       |        |
        +-----------------------+       |        +------------------------+
        |                               |                                 |
        v                               v                                 v
+---------------+             +------------------+             +-------------------+
|  SSRF Guard   |             | Playwright Core  |             |  SQLite Database  |
| Blocks 127/8  |             | Headless Chrome  |             | webcheck.sqlite   |
| Blocks 10/8   |             +--------+---------+             +-------------------+
| Blocks 192/16 |                      |
+---------------+       +--------------+---------------+
                        |              |               |
                        v              v               v
                +---------------+ +----------+ +---------------+
                | Link Crawler  | | axe-core | |  SEO & Vitals |
                | 404 & 301s    | | WCAG 2.1 | | Performance   |
                +---------------+ +----------+ +---------------+
```

---

## 💯 Scoring Engine (100-Point Scale)

WebCheck features a transparent scoring algorithm with zero arbitrary or hidden deductions:

| Category | Maximum Points | Deductions Breakdown |
| :--- | :---: | :--- |
| **Broken Links** | **25 pts** | -5 pts per broken link (up to -25 pts) |
| **Accessibility** | **25 pts** | Critical: -5 pts each • Serious: -3 pts each • Moderate: -1 pt each |
| **Images & Alt Text** | **15 pts** | Missing alt: -2 pts each • Empty alt: -1 pt each |
| **Performance** | **25 pts** | Scaled from 0-100 Core Web Vitals curve (LCP, FCP, TBT, CLS) |
| **Technical SEO** | **10 pts** | Critical errors (missing title/H1/viewport): -3 pts • Warnings: -0.5 pt |
| **Total** | **100 pts** | **100% Transparent Point System** |

### Health Rating Classifications
- 🟢 **90 – 100:** **Excellent** — Top-tier quality, accessible, and fast.
- 🔵 **75 – 89:** **Good** — Solid fundamentals with minor optimization points.
- 🟡 **50 – 74:** **Needs Improvement** — Notable broken links, SEO gaps, or contrast errors.
- 🔴 **0 – 49:** **Poor** — Critical structural, loading, or usability defects.

---

## 🛡️ Security & Safe Scanning (SSRF Protection)

To prevent Server-Side Request Forgery (SSRF) and protect local networks:
- **Localhost Blocked:** Rejects `localhost`, `*.localhost`, `0.0.0.0`, and `*.internal`.
- **Private IP Ranges Blocked:** Rejects `127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16` (Cloud Metadata), and `::1`.
- **Protocol Whitelist:** Enforces strict `http://` and `https://` schemas (blocks `file://`, `ftp://`, `javascript:`).
- **Resource Constraints:** Timeouts capped at 25 seconds; browser processes launch with `--no-sandbox` and `--disable-dev-shm-usage`.

---

## 🖥️ Dashboard Sections

1. **Executive Overview:** High-level dashboard with radial SVG score gauge, category summary cards, and score deduction breakdown.
2. **New Scan:** Real-time URL validation with live progress stepper tracking Playwright stages, and cancel scan capability.
3. **Scan History:** Persistent SQLite table with search filtering, record deletion, and side-by-side audit comparison.
4. **Broken Links:** Interactive table with filters for Broken (404/500), Redirects (301/302), and Valid links with fix advice.
5. **Accessibility:** Detailed WCAG violations by severity (Critical, Serious, Moderate, Minor) with affected HTML code snippets and remediation steps.
6. **Performance:** Core Web Vitals grid (FCP, LCP, TBT, CLS, Speed Index) and actionable speed suggestions.
7. **SEO Analysis:** Diagnostic checklist for Title, Meta Description, Mobile Viewport, Canonical, H1 semantics, Favicon, robots.txt, and sitemap.xml.
8. **Reports:** One-click downloads for PDF, JSON, and CSV exports.
9. **Settings:** Light/Dark mode switcher, backend API status, and SQLite record management.

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js:** v18.0.0 or higher (v24+ recommended)
- **npm:** v9.0.0 or higher

### 1. Clone & Install
```bash
git clone https://github.com/aaditya/webcheck.git
cd webcheck
npm install
```

### 2. Install Playwright Chromium Browser
```bash
cd backend
npx playwright install chromium
cd ..
```

### 3. Start Development Servers
```bash
# Terminal 1: Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2: Frontend Dashboard (http://localhost:5173)
npm run dev:frontend
```

Open your browser at `http://localhost:5173` to start auditing websites!

---

## 🧪 Automated Test Suite

WebCheck includes end-to-end and unit tests verifying all modules:

```bash
# Run the entire test suite across frontend and backend:
npm test
```

### Verified Test Cases:
- `health.test.mjs`: Validates Express `/api/health` connectivity.
- `scanner.test.mjs`: End-to-end live audit on `https://example.com` via Playwright Chromium.
- `sql.test.mjs`: SQLite table creation, insertion, queries, and file serialization.
- `suite.test.mjs`:
  - SSRF protection (private IP blocking, protocol enforcement).
  - Image auditing (missing and empty alt tags).
  - Health scoring engine (point calculations and deductions).
  - SQLite persistence, retrieval, diff comparison, and deletion.
  - Multi-format report generation (JSON and CSV).
- `preview.test.mjs`: Vite preview server rendering dashboard assets.

---

## 📑 Multi-Format Report Exports

- **PDF Export:** Branded, high-resolution vector PDF generated via Playwright's headless print engine (`/api/report/:id/pdf`).
- **JSON Export:** Structured JSON schema containing all metrics, selectors, and raw data (`/api/report/:id/json`).
- **CSV Export:** Tabular CSV with findings, statuses, and recommended developer actions (`/api/report/:id/csv`).

---

## 📄 License

MIT License — Free and Open Source. Created for the global developer community.
