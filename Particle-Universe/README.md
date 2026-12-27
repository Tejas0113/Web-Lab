<div align="center">

# 🌌 Particle Universe

### Interactive particle physics playground with vortexes, noise fields, and black holes.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Motion](https://img.shields.io/badge/Motion-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Particle-Universe` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

Particle Universe simulates thousands of interactive particles shaped in real time by your cursor. Powered by a spatial grid for smooth performance, it includes configurable presets, color palettes, procedural noise, live performance stats, keyboard shortcuts, and synthesized audio.

## Key Features

- Custom 2D physics simulation with spatial hashing (`src/engine/physics.ts`, `src/engine/spatialGrid.ts`)
- Perlin/procedural noise fields, palettes, and force presets (`src/engine/`)
- Real-time control panel, stats overlay, toast notifications & keyboard shortcuts modal
- Interactive Web Audio feedback (`src/engine/audio.ts`)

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
Particle-Universe/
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
      ControlPanel.tsx
      FirstTimeHint.tsx
      Navbar.tsx
      PauseOverlay.tsx
      ShortcutsModal.tsx
      StatsOverlay.tsx
      Toast.tsx
    engine/
      audio.ts
      noise.ts
      palettes.ts
      physics.ts
      presets.ts
      renderer.ts
      spatialGrid.ts
    types/
      index.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Particle-Universe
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
