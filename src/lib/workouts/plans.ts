import { WorkoutPlan } from "./types";

export const STARTER_PACKAGE: WorkoutPlan = {
    id: "starter-package",
    title: "Starter Package (20 min + optional Kegels)",
    description: "Fat loss + muscle + endurance. Beginner-friendly.",
    defaults: {
        rounds: 3,
        restBetween: 15,
        restAfterRound: 60,
        mode: "guided",
        includeFinisherByDefault: true
    },
    main: [
        { id: "pushups", name: "Push-ups", target: "10-15 reps", hint: "Incline/knees if needed.", workSeconds: 40, media: { type: "frames", exerciseId: "pushups", fps: 15 }},
        { id: "squats", name: "Squats", target: "15-20 reps", hint: "Chest tall, hips back.", workSeconds: 45, media: { type: "frames", exerciseId: "squats", fps: 15 }},
        { id: "plank", name: "Plank", target: "30-45 sec", hint: "Breathe, don't sag hips.", workSeconds: 40, media: { type: "frames", exerciseId: "plank", frameCount: 1, fps: 1 }},
        { id: "highknees", name: "High Knees / Fast March", target: "30 sec", hint: "Low impact: fast march.", workSeconds: 30, media: { type: "frames", exerciseId: "highknees", frameCount: 3, fps: 15 }},
        { id: "burpees", name: "Burpees", target: "5-8 reps", hint: "Step-back option if needed.", workSeconds: 40, media: { type: "frames", exerciseId: "burpees", fps: 15 }},
    ],
    finisher: [
        { id: "kegels", name: "Kegels", target: "10 reps (hold 3-5s), relax 5s", hint: "Gentle lift. Don't squeeze glutes/thighshard. Don't hold breath.", workSeconds: 60, media: { type: "frames", exerciseId: "kegels", frameCount: 1, fps: 1 }}
    ]
};

export const PLANS: WorkoutPlan[] = [ STARTER_PACKAGE ];