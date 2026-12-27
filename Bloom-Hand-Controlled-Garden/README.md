<div align="center">

# 🌸 Bloom — Hand-Controlled Garden

### Generative art garden controlled by real-time browser hand gestures.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![MediaPipe Tasks Vision](https://img.shields.io/badge/MediaPipe%20Tasks%20Vision-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://bloom-hand-controlled-garden.vercel.app) · [**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Bloom-Hand-Controlled-Garden` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

Bloom uses `@mediapipe/tasks-vision` to transform webcam hand movements into a living botanical canvas. Point your index finger to bloom procedural flowers, open both palms to clear the canvas, and enjoy gentle synthesized audio cues.

## Key Features

- Real-time gesture recognition via MediaPipe Tasks Vision (`src/utils/gestureRecognizer.ts`)
- Procedural flower and ambient environment renderers (`src/utils/flowerRenderer.ts`, `environmentRenderer.ts`)
- Camera preview, gesture feedback HUD, permission-denied recovery modal, settings & tutorial
- Ambient sound engine (`src/utils/audio.ts`)

## Tech Stack

- **React**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **MediaPipe Tasks Vision**
- **Motion**
- **Lucide Icons**
- **Canvas Confetti**
- **Google GenAI**
- **Express**

## Project Structure

```text
Bloom-Hand-Controlled-Garden/
.env.example
.gitignore
bun.lock
index.html
metadata.json
package.json
tsconfig.json
vite.config.ts
  src/
    App.tsx
    index.css
    main.tsx
    types.ts
    components/
      CameraPreview.tsx
      GardenCanvas.tsx
      GestureFeedback.tsx
      LandingHero.tsx
      PermissionDeniedModal.tsx
      SettingsModal.tsx
      TopNav.tsx
      TutorialModal.tsx
    utils/
      audio.ts
      environmentRenderer.ts
      flowerRenderer.ts
      gestureRecognizer.ts
      handTracker.ts
      particleEngine.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Bloom-Hand-Controlled-Garden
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
