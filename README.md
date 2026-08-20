# TempMal.com — Free Temporary Email & Disposable Mailbox

> **Temporary Email That Shields Your Real Mailbox**
> Create a free disposable email address instantly. Receive emails online without exposing your personal inbox.

TempMal.com is a real, fully-functional temporary email service powered directly by the official [Mail.tm](https://mail.tm/) REST API and Mercure real-time event streaming.

---

## 🌟 Key Features

- **Live Mail.tm Integration:** Real inbox creation, token authentication, and email reception.
- **Real-Time Updates:** Real-time Mercure SSE event listening with fallback smart polling.
- **Sanitized HTML Email Reader:** Safely renders incoming emails using DOMPurify to prevent XSS, malicious scripts, and unauthorized iframes.
- **One-Click Clipboard Copy & QR Code:** Instant copy with tactile visual feedback and mobile scan QR support.
- **Domain & Username Customization:** Select active domains and custom username prefixes.
- **Persistent Sessions:** Restores active temporary mailboxes across browser reloads via `localStorage`.
- **Dark Mode Support:** Light, dark, and system preference detection.
- **Fully Responsive & Accessible:** Fluid mobile-first SaaS design with ARIA compliance.

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
The application will launch on `http://localhost:3000`.

### 3. Production Build
```bash
npm run build
```

---

## 🛡️ Attribution & Terms Compliance

- Temporary email functionality is powered by [Mail.tm](https://mail.tm/).
- Compliance with the 8 QPS rate-limit per IP and strictly non-reselling usage terms.
- © 2026 TempMal.com. All rights reserved.
