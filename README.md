# 🌐 WebCheck — Professional Website Quality Auditor

> A modern, zero-budget (₹0 / $0), full-stack website auditing platform built with TypeScript, React, Vite, Tailwind CSS, Express, Playwright, axe-core, Lighthouse, and SQLite.

---

## 📌 Features Overview

- 🔗 **Broken Link Detection:** Crawls internal and external links, detecting broken HTTP statuses, redirect loops, and timeouts.
- 🖼️ **Image Auditing:** Identifies missing or blank alt text, oversized images, and broken image sources.
- ♿ **Accessibility Inspection:** Runs deep accessibility rule evaluations using `axe-core` across WCAG 2.1 standards.
- ⚡ **Performance Metrics:** Measures real Lighthouse metrics including FCP, LCP, CLS, and TBT.
- 🔍 **Technical SEO Analysis:** Analyzes titles, descriptions, canonicals, viewport tags, heading hierarchies, robots.txt, and sitemaps.
- 💯 **Transparent Scoring Engine:** Evaluates overall site health on a 100-point scale with transparent mathematical deduction breakdowns.
- 🗄️ **Persistent Scan History:** Saves audit runs in an embedded SQLite database with comparison diffs over time.
- 📑 **Multi-Format Export:** Generates clean PDF, JSON, and CSV reports locally.

---

## 💰 The Zero-Cost Guarantee (₹0 / $0)

WebCheck strictly adheres to a zero-budget architecture:
- ❌ **No Paid APIs or API Keys:** All audits run locally via open-source tools.
- ❌ **No Cloud Subscriptions:** Operates completely on your local workstation.
- ❌ **No External Databases:** Uses lightweight, zero-configuration local SQLite.
- ❌ **No Paid UI Kits:** Built with free Tailwind CSS and Lucide React icons.

---

## 🏗️ Architecture

```
WebCheck/
├── backend/                  # Express + TypeScript API server
│   ├── src/
│   │   ├── routes/          # REST API endpoints
│   │   ├── services/        # Playwright, axe-core, Lighthouse, SEO, link crawlers
│   │   ├── db/              # SQLite database schemas and queries
│   │   ├── app.ts           # Express app setup & middleware
│   │   └── index.ts         # Server entrypoint
│   └── package.json
├── frontend/                 # React + Vite + Tailwind CSS dashboard
│   ├── src/
│   │   ├── components/      # Modular UI components & charts
│   │   ├── pages/           # Dashboard views (Overview, Audit, History, Settings)
│   │   ├── types/           # Shared TypeScript interfaces
│   │   └── App.tsx          # Root dashboard layout
│   └── package.json
├── DEVELOPMENT_PROGRESS.md   # Live phase-by-phase development tracker
├── package.json              # Monorepo workspace configuration
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or higher (v24+ recommended)
- **npm**: v9.0.0 or higher

### Installation

1. Clone or navigate to the repository:
   ```bash
   cd WebCheck
   ```

2. Install all dependencies across both packages:
   ```bash
   npm install
   ```

3. Start development servers:
   ```bash
   # In terminal 1 (Backend API on http://localhost:5000):
   npm run dev:backend

   # In terminal 2 (Frontend Dashboard on http://localhost:5173):
   npm run dev:frontend
   ```

---

## 🛡️ Security & Safe Scanning

WebCheck includes built-in safeguards:
- **SSRF Prevention:** Blocks private IP ranges (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, `172.16.0.0/12`, `::1`, `localhost`).
- **Resource Constraints:** Caps concurrent crawls, memory usage, and request timeouts.
- **Protocol Whitelisting:** Enforces `http://` and `https://` only.

---

## 📄 License

MIT License — Free and Open Source for everyone.
