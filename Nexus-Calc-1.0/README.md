<div align="center">

# 🧮 NEXUS CALC — Scientific Calculator Workspace

### Modern scientific calculator with trigonometry, combinatorics, memory, and function explorer.

![React](https://img.shields.io/badge/React-161b22?style=flat-square&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-161b22?style=flat-square&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-161b22?style=flat-square&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-161b22?style=flat-square&logoColor=white) ![Motion](https://img.shields.io/badge/Motion-161b22?style=flat-square&logoColor=white) ![License: MIT](https://img.shields.io/badge/License-MIT-0ea5e9?style=flat-square)

[**Live Demo**](https://nexus-calc-10.vercel.app) · [**Back to Web-Lab**](https://github.com/Tejas0113/Web-Lab) · [**MIT License**](./LICENSE)

</div>

---

> **Note:** Previously maintained as standalone repository `Nexus-Calc-1.0` and consolidated into [`Tejas0113/Web-Lab`](https://github.com/Tejas0113/Web-Lab) for a cleaner portfolio structure.

## Overview

NEXUS CALC goes beyond a basic web calculator by combining a custom calculator hook engine, persistent calculation history, memory registers, an interactive function explorer, keyboard shortcuts modal, and privacy notice.

## Key Features

- Modular state hooks: `useCalculator`, `useHistory`, and `useMemory` (`src/hooks/`)
- Interactive mathematical function explorer (`src/components/FunctionExplorer.tsx`)
- Keyboard shortcuts modal and structured button/function datasets (`src/data/`)
- Responsive scientific keypad with local-first privacy design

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
Nexus-Calc-1.0/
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
    types.ts
    components/
      FeatureSection.tsx
      Footer.tsx
      FunctionExplorer.tsx
      Hero.tsx
      HowItWorks.tsx
      KeyboardShortcutsModal.tsx
      Navbar.tsx
      PrivacyNotice.tsx
      Calculator/
        AdvancedPanel.tsx
        BasicKeypad.tsx
        Calculator.tsx
        CalculatorButton.tsx
        CalculatorDisplay.tsx
        HistoryPanel.tsx
        MemoryPanel.tsx
        ScientificKeypad.tsx
        StepsDrawer.tsx
    data/
      calculatorButtons.ts
      functionsData.ts
    hooks/
      useCalculator.ts
      useHistory.ts
      useMemory.ts
      useTheme.ts
    utils/
      expressionParser.ts
      numberFormatter.ts
      stepSolver.ts
      storage.ts
```

## Getting Started

### Prerequisites

- **Node.js** 18+ (or **Bun**)
- **npm** (or compatible package manager)

### Installation & Local Development

```bash
git clone https://github.com/Tejas0113/Web-Lab.git
cd Web-Lab/Nexus-Calc-1.0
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
