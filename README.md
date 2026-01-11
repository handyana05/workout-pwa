# Starter Package Workout App

A lightweight, privacy-first workout app built with **Next.js** for short daily training.
Designed for **fat loss, muscle, and endurance**, with an optional **Kegels finisher**.

- ~20 minutes per session
- No gym, no equipment
- iPhone-friendly (Add to Home Screen)
- No accounts, no cloud, no tracking
- Beginner-safe and extendable by design

---

## Features

### Workout
- 20-minute full-body circuit:
  - Push-ups
  - Squats
  - Plank
  - High Knees / Fast March
  - Burpees
- Optional Kegels finisher
- Guided (timed) or Manual (tap “Next”) modes
- Adjustable rounds and rest times

### Exercise Demos
- Local animated frame sequences (no YouTube, no streaming)
- Stored in `public/frames`
- Optimized for mobile performance
- Automatically pauses when workout is paused

### Storage Control (User Choice)
- None: nothing saved
- Settings only: rounds, rest, mode
- Last 7 sessions: small local history

All data stays on the device.

### iPhone Support
- Works in Safari
- Supports Add to Home Screen
- Offline-friendly after first load

---

## Tech Stack
- Next.js (App Router)
- TypeScript
- React Hooks
- next/image (unoptimized for animation frames)
- No backend
- No analytics
- No external APIs

---

## Project Structure

public/
  frames/
    pushups/1.png ... 4.png
    squats/1.png ... 4.png
    plank/1.png ... 4.png
    highknees/1.png ... 4.png
    burpees/1.png ... 4.png
    kegels/1.png ... 4.png

src/
  app/
    page.tsx        (Main UI)
    layout.tsx     (Metadata / viewport)
    globals.css

  components/
    FrameSequence.tsx
    WorkoutPlayer.tsx

  lib/
    engine/
      workoutEngine.ts
    storagePolicy.ts
    workouts/
      types.ts
      plans.ts

---

## Getting Started

Install dependencies:
npm install

Run locally:
npm run dev

Open in browser:
http://localhost:3000

---

## Using on iPhone

1. Open the app in Safari
2. Tap Share
3. Choose Add to Home Screen
4. Launch it like a native app

---

## Workout Logic (High Level)

- Workouts are defined as data, not hard-coded UI
- A small engine controls rounds, rest timing, guided vs manual flow, and optional finisher
- UI only renders the current workout state

This design allows:
- Adding new exercises
- Adding new workout plans
- Beginner, knee-friendly, or intermediate versions

---

## Extending the App

You can easily add:
- New exercises (frames + data entry)
- New workout plans
- Alternative finishers
- Progression rules (weekly increases)

No refactor required.

---

## Design Principles
- Simple over clever
- Local over cloud
- User control over tracking
- Beginner safety over intensity
- Maintainable over flashy

---

## License
Personal / private use.

You are free to modify this project for your own training or learning.
