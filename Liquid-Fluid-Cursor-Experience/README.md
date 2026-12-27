<div align="center">

# 💧 Liquid Fluid Cursor Experience

### Fullscreen GPU-accelerated fluid simulation with live wallpaper export.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Motion](https://img.shields.io/badge/Motion-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://liquid-fluid-cursor.vercel.app) · [**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Liquid-Fluid-Cursor-Experience` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

A creative-coding showcase featuring a WebGL fluid simulation driven by organic vorticity, inertia, and responsive pointer physics. Users can switch color presets, tweak simulation parameters, preview wallpaper mode, and export standalone web wallpapers as a ZIP bundle.

## Key Features

- Custom WebGL fluid solver and GL helper utilities (`src/fluid/FluidSimulation.ts`, `src/fluid/glUtils.ts`)
- Configurable color presets and fluid physics parameters (`src/config/`)
- Live wallpaper preview mode and ZIP export generator (`src/utils/wallpaperExport.ts`, `jszip`)
- Sleek minimal overlay UI and collapsible control panel

## Tech Stack

- **React**
- **TypeScript**
- **Vite**
- **Tailwind CSS**
- **Motion**
- **Lucide Icons**
- **JSZip**
- **Google GenAI**
- **Express**

## Project Structure

```text
Liquid-Fluid-Cursor-Experience/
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
      ControlPanel.tsx
      FluidBackground.tsx
      LiveWallpaperModal.tsx
      OverlayContent.tsx
      WallpaperPreviewMode.tsx
    config/
      colorPresets.ts
      fluidConfig.ts
    fluid/
      FluidSimulation.ts
      glUtils.ts
      shaders/
        advection.ts
        clear.ts
        curl.ts
        display.ts
        divergence.ts
        gradientSubtract.ts
        pressure.ts
        splat.ts
        vertex.ts
        vorticity.ts
    utils/
      wallpaperExport.ts
      webWallpaperGenerator.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Liquid-Fluid-Cursor-Experience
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
