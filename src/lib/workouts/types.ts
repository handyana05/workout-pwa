export type ExerciseId = 
    | "pushups"
    | "squats"
    | "plank"
    | "highknees"
    | "burpees"
    | "kegels";

export type Media =
    | { type: "frames"; exerciseId: ExerciseId; frameCount?: number; fps?: number };

export type Exercise = {
    id: ExerciseId;
    name: string;
    target: string;
    hint?: string;

    // Guided mode uses this time box; manual mode ignores it
    workSeconds?: number;

    media?: Media;

    // Optional: make it starter-friendly + future-proof
    regression?: string[];
    progressions?: string[];
};

export type WorkoutPlan = {
    id: string;
    title: string;
    description?: string;

    // Main exercises (round-based)
    main: Exercise[];

    // Optional finisher (run once at end)
    finisher?: Exercise[];

    // Defaults (user car still override in UI)
    defaults: {
        rounds: number;
        restBetween: number;
        restAfterRound: number;
        mode: "guided" | "manual";
        includeFinisherByDefault?: boolean;
    }
};