<div align="center">

# ☕ Artisan Brew Landing

### Sleek single-page landing website for a craft coffee shop.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Motion](https://img.shields.io/badge/Motion-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://artisan-brew-landing.vercel.app) · [**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Artisan-brew-landing` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

A clean, responsive marketing landing page for a craft coffee shop built with React, Vite, Tailwind CSS, and Motion. Includes structured hero, digital menu, contact, navigation, and footer components.

## Key Features

- Modular React landing sections: Navbar, Hero, Menu, Contact, and Footer (`src/components/`)
- Menu items and showcase content decoupled in `src/data.ts`
- Smooth animations powered by Motion and icons via Lucide React

## Tech Stack

- **React**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Motion**
- **Lucide Icons**
- **Google GenAI**
- **Express**

## Project Structure

```text
Artisan-Brew-Landing/
.env.example
.gitignore
index.html
metadata.json
package.json
tsconfig.json
vite.config.ts
  src/
    App.tsx
    data.ts
    index.css
    main.tsx
    components/
      Contact.tsx
      Footer.tsx
      Hero.tsx
      Menu.tsx
      Navbar.tsx
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Artisan-Brew-Landing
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
