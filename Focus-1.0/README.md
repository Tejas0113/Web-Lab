<div align="center">

# 🎯 Focus — Task Management & Deep Work Timer

### Minimal task manager combined with a distraction-free deep work focus timer.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Motion](https://img.shields.io/badge/Motion-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://focus-10.vercel.app) · [**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Focus-1.0` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

Focus helps organize daily tasks and execute distraction-free work sessions. It includes quick-capture modals, full task CRUD with confirmation dialogs, progress visualization, and a dedicated focus timer hook.

## Key Features

- Task manager with cards, creation/edit modals, quick-capture & confirm dialogs
- Dedicated focus mode with custom timer hook (`src/hooks/useFocusTimer.ts`)
- Progress tracking section and polished landing hero/features/footer layout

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
Focus-1.0/
.env.example
.gitignore
index.html
metadata.json
package.json
tsconfig.json
vite.config.ts
  src/
    App.tsx
    index.css
    main.tsx
    components/
      ConfirmDialog.tsx
      Features.tsx
      FinalCTA.tsx
      FocusMode.tsx
      Footer.tsx
      Hero.tsx
      Navbar.tsx
      ProgressSection.tsx
      QuickCaptureModal.tsx
      TaskCard.tsx
      TaskManager.tsx
      TaskModal.tsx
    hooks/
      useFocusTimer.ts
      useTasks.ts
      useTheme.ts
    types/
      task.ts
    utils/
      dateUtils.ts
      sound.ts
      storage.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Focus-1.0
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
