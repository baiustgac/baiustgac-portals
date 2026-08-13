```markdown
# BAIUST MUN 2026 – Portals & Public Site  
_Delegate, Delegation-Head, Secretariat & Executive-Board Portals_  

[![CI](https://github.com/<your-org>/baiustgac-portals/actions/workflows/ci.yml/badge.svg)](../../actions)
[![Deploy](https://github.com/<your-org>/baiustgac-portals/actions/workflows/deploy.yml/badge.svg)](../../actions)

> One code-base that powers the **BAIUST Model United Nations 2026** ecosystem – the marketing website, three role-specific portals, serverless back-end, e-mail/push notification layer, and infrastructure-as-code for Firebase Hosting & Cloud Functions.

---

## ✨ Key Features

| Domain | Highlights |
|--------|------------|
| **Public Site** | Marketing pages, conference details, registration forms, FAQs. |
| **Delegate Portal** | Application status timeline, manual payment submission, badge download, committee resources, push notifications. |
| **Delegation-Head Portal** | Roster builder, bulk payment workflow, invoice generation, status dashboard. |
| **Secretariat Portal** | Application review, fee-tier assignment, finance verification queue, allocation console, analytics widgets, audit logs. |
| **Executive-Board Portal** | Read-only view of assigned committee, access to resource uploads, push updates. |

---

## 🛠 Tech Stack

* **Frontend** – Next.js 13 (App Router) + TypeScript + Tailwind (“Diplomatic Elegance” design system).  
* **Backend / BaaS** – Firebase (v9 modular SDK).  
  * Authentication (Email/Password) + Custom Claims for RBAC  
  * Firestore (row-level rules)  
  * Cloud Functions (TypeScript, Nest-style)  
  * Cloud Storage (uploads, badge PDFs)  
  * Cloud Messaging (FCM)  
  * Cloud Build for CI/CD  
* **Payments** – Manual (bKash / Bank Transfer), verified by Secretariat-Finance.  
* **E-mail** – [Resend](https://resend.com/) + React Email templates.  
* **Dev Tooling** – pnpm, ESLint, Prettier, Husky, Playwright, Jest, Biome, GitHub Actions.  
* **Mobile** – Optional Trusted Web Activity (TWA) wrapper for Play Store distribution.

---

## 🗂 Repository Structure

```
.
├── apps/
│   ├── public-site/           # Marketing website (Next.js)
│   ├── delegate-portal/       # Delegate & Delegation-Head UI
│   ├── secretariat-portal/    # Secretariat dashboard
│   └── exec-board-portal/     # Executive-Board read-only portal
├── functions/                 # Firebase Cloud Functions (TS)
│   ├── src/
│   │   ├── index.ts
│   │   ├── lib/
│   │   │   ├── email.ts       # Resend wrapper
│   │   │   ├── fcm.ts
│   │   │   └── ...
│   │   └── triggers/
│   └── emails/                # React-Email templates
├── scripts/
│   └── clean-demo.sh          # Purges demo/mock artefacts
├── firestore.rules
├── firestore.indexes.json
├── .github/workflows/         # CI / CD pipelines
├── .env.example               # Environment variable template
└── package.json
```

---

## 🚀 Quick Start (Development)

```bash
# 1. Clone & install
git clone https://github.com/baiustgac/baiustgac-portals.git
cd baiustgac-portals
pnpm install

# 2. Copy & fill env variables
cp .env.example .env.local
# › edit .env.local with your Firebase + Resend credentials

# 3. Start emulators + all apps
pnpm run dev                 # runs turbo dev for all Next.js apps
pnpm run emu                 # starts Firebase Emulator Suite (optional)
```

Open  
* `http://localhost:3000` – Public site  
* `http://localhost:3100` – Delegate Portal  
* `http://localhost:3200` – Secretariat Portal  
* `http://localhost:3300` – Exec-Board Portal  

> Port numbers configurable via each app’s `package.json`.

---

## ⚙️ Environment Variables

| Name | Description |
|------|-------------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | … |
| `FIREBASE_PRIVATE_KEY` | Service account private key (escaped) |
| `RESEND_API_KEY` | Resend secret key |
| `NEXT_PUBLIC_SHOW_DEMO` | `true/false` – toggle demo-login buttons (default `false`) |

See `.env.example` for the full list.

---

## 🔧 Scripts

| Command | What it does |
|---------|--------------|
| `pnpm dev`          | Parallel dev servers for all Next apps. |
| `pnpm lint_applet`  | ESLint + Biome checks. |
| `pnpm compile_applet` | TypeScript build of Cloud Functions. |
| `pnpm test`         | Run Jest unit tests. |
| `pnpm e2e`          | Playwright end-to-end tests. |
| `pnpm clean:demo`   | Execute `scripts/clean-demo.sh` – purge all demo data. |
| `pnpm deploy`       | Shortcut: `firebase deploy --only hosting,functions`. |

---

## ☁️ Deployment

### One-shot manual

```bash
# Build everything
pnpm run build

# Deploy rules & functions & hosting
firebase deploy --only firestore:rules,firestore:indexes,functions,hosting
```

### Continuous Deployment (GitHub Actions)

1. Create secrets in **Settings → Secrets → Actions**  
   * `GCLOUD_SERVICE_KEY` (base64 service-account json)  
   * `FIREBASE_TOKEN`  
   * `RESEND_API_KEY` etc.
2. Push to **main** – `deploy.yml` builds and deploys automatically.

---

## 📱 Android Packaging (Trusted Web Activity)

1. Ensure PWA installability (manifest + service-worker).  
2. `npm i -g @bubblewrap/cli`  
3. `bubblewrap init --manifest=https://mun.baiust.edu.bd/manifest.json`  
4. `bubblewrap build` → generates `app-release-bundle.aab` for Play Store.  
5. Add `.well-known/assetlinks.json` with signing key SHA-256.

---

## 🛡 Security & RBAC

* Firebase Auth custom claims: `DELEGATE`, `DELEGATION_HEAD`, `EXEC_BOARD`, `SECRETARIAT_REVIEW`, `SECRETARIAT_FINANCE`, `SECRETARIAT_ALLOC`, `ADMIN`.  
* Firestore rules enforce row-level access and protect server-controlled fields (`feeAmountBDT`, `paymentStatus`, `allocation`, …).  
* All state-changing writes (approvals, payment verification, allocations) occur only via Cloud Functions with role checks.  

---

## 🧹 Demo / Mock Data Policy

```bash
npm run clean:demo
```

Purges:

* `seed/`, `firestore_export/`, `**/__mocks__/`, `**/*.fixture.*`  
* `.firebase/` emulator data  
* local .env files except `.env.example`  
* Sample images/docs under `public/demo/`, `storage/uploads/demo/`  

> CI fails if demo artefacts are detected in a Pull Request.

---

## 🤝 Contributing

1. Fork → `git checkout -b feature/my-feature`  
2. Commit with conventional commits.  
3. `git push origin feature/my-feature`  
4. Open a PR to **develop** branch.  

All PRs run the full CI suite (lint, type-check, unit tests, e2e).

---

## 📝 License

© 2024–2026 BAIUST Global Affairs Council.  
Code released under the **MIT License**. See [LICENSE](LICENSE) for details.

---

### Need Help?

Open an issue or mail us at **secretariat@mun.baiust.edu.bd**. Pull requests welcome!

Enjoy building diplomacy in the digital age ✨
```
