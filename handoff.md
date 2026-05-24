# Handoff

## What exists

Vite + React + TypeScript app bootstrapped in this directory. Chart.js (`chart.js` + `react-chartjs-2`) installed for graphing.

## Stack

- Vite 8
- React 19
- TypeScript 6
- Chart.js 4 with react-chartjs-2 wrapper

## Current state

- Single page app with one sample line chart (Revenue vs Expenses, 6 months)
- `src/App.tsx` — main component, registers Chart.js modules, renders a `<Line>` chart
- Minimal CSS in `src/App.css` and `src/index.css` (dark mode support via prefers-color-scheme)
- Build passes (`npm run build`)
- No routing, no state management, no backend

## Commands

- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run lint` — eslint

## Next steps

- Add real data sources / API integration
- More chart types (bar, pie, etc.)
- Dashboard layout with multiple panels
- Routing if multiple pages needed
