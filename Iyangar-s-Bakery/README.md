<div align="center">

# 🥐 Iyangar's Bakery

### Modern responsive bakery storefront showcasing breads, cakes, pastries, and cookies.

![Next.js](https://img.shields.io/badge/Next.js-161b22?style=flat-square&logoColor=white) ![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Motion](https://img.shields.io/badge/Motion-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://iyangar-s-bakery.vercel.app) · [**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Iyangar-s-Bakery` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

A Next.js storefront experience for Iyangar's Bakery designed to showcase fresh breads, cakes, pastries, cookies, and traditional specials with a clean responsive layout and interactive UI styling.

## Key Features

- Next.js App Router wrapper serving responsive storefront (`app/`, `public/`)
- Interactive product showcase and bakery menu layout (`public/index.html`, `public/script.js`)
- Tailwind CSS and reusable utility/hook setup (`hooks/`, `lib/`)

## Tech Stack

- **Next.js**
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Motion**
- **Lucide Icons**
- **Google GenAI**

## Project Structure

```text
Iyangar-s-Bakery/
.env.example
.eslintrc.json
.gitignore
eslint.config.mjs
metadata.json
next-env.d.ts
next.config.ts
package.json
postcss.config.mjs
tsconfig.json
  app/
    globals.css
    layout.tsx
    route.ts
  hooks/
    use-mobile.ts
  lib/
    utils.ts
  public/
    index.html
    script.js
    styles.css
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Iyangar-s-Bakery
npm install
npm run dev
```

### Environment Variables

If you enable optional AI/server features, copy `.env.example` to `.env` and supply the required values:

```bash
cp .env.example .env
```

### Production Build

```bash
npm run build
```

## License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.

---

<div align="center">
  Built by <a href="https://github.com/Tejas0113"><strong>Tejas Namde</strong></a> · B.Tech CSE (Cybersecurity), ITM Skills University
</div>
