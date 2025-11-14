# Today Dashboard

Apple-inspired daily dashboard crafted with Next.js 16 + Tailwind CSS 4. The interface focuses on calm depth, crisp typography, and smooth micro-interactions to help plan and track an ideal day.

## Features
- Full-height vertical timeline with draggable task cards, inline editing, and premium neumorphic styling.
- Task controls: start/pause focus, completion toggle, progress micro-bar, and contextual insights.
- Global controls for adding, editing, and deleting tasks, plus a streak counter and animated daily progress ring.
- Timer & Stopwatch widget with Apple Watch-style circular visualization, laps, presets, and millisecond precision.
- Pure white theme, soft shadows, SF Pro-inspired typography, and carefully tuned motion.

## Getting Started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` to explore the dashboard.

## Production Build

```bash
npm run build
npm start
```

## Tech Stack
- Next.js App Router
- Tailwind CSS v4
- @dnd-kit for drag-to-reorder interactions
- lucide-react icon set

## Deployment

The project is ready for Vercel. Build locally first, then deploy:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-eb05175e
```
