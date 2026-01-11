import type { Exercise } from "../workouts/types";

export type Phase = "idle" | "work" | "restBetween" | "restRound" | "done";

export type EngineConfig = {
  rounds: number;
  restBetween: number;
  restAfterRound: number;
  mode: "guided" | "manual";
  includeFinisher: boolean;
  main: Exercise[];
  finisher?: Exercise[];
};

export type EngineState = {
  phase: Phase;
  round: number;        // 1..rounds, 0 when idle
  index: number;        // exercise index in active list
  inFinisher: boolean;  // whether we are in finisher list
  remaining: number;    // seconds for current phase
};

export function initialState(): EngineState {
  return { 
    phase: "idle", 
    round: 0, 
    index: 0, 
    inFinisher: false, 
    remaining: 0 
  };
}

function workSeconds(ex: Exercise, fallback = 40) {
  return ex.workSeconds ?? fallback;
}

export function startWorkout(cfg: EngineConfig): EngineState {
  return {
    phase: "work",
    round: 1,
    index: 0,
    inFinisher: false,
    remaining: cfg.mode === "guided" ? workSeconds(cfg.main[0], 40) : 0,
  };
}

export function currentExercise(cfg: EngineConfig, st: EngineState): Exercise | null {
  if (st.phase !== "work") {
    return null;
  }

  const list = st.inFinisher ? (cfg.finisher ?? []) : cfg.main;
  
  return list[st.index] ?? null;
}

export function advance(cfg: EngineConfig, st: EngineState): EngineState {
  if (st.phase === "idle" || st.phase === "done") {
    return st;
  }

  const list = st.inFinisher ? (cfg.finisher ?? []) : cfg.main;
  const lastInList = st.index >= list.length - 1;

  // From rest -> go to work
  if (st.phase === "restBetween" || st.phase === "restRound") {
    const ex = list[st.index];
    return { 
        ...st, 
        phase: "work", 
        remaining: cfg.mode === "guided" ? workSeconds(ex) : 0 
    };
  }

  // From work -> next step or rest
  if (!lastInList) {
    const nextIndex = st.index + 1;
    if (cfg.restBetween > 0) {
      return { 
        ...st, 
        phase: "restBetween", 
        index: nextIndex, 
        remaining: cfg.restBetween 
      };
    }

    const ex = list[nextIndex];

    return { 
        ...st, 
        phase: "work", 
        index: nextIndex, 
        remaining: cfg.mode === "guided" ? workSeconds(ex) : 0 
    };
  }

  // End of list
  if (!st.inFinisher) {
    // End of round
    const lastRound = st.round >= cfg.rounds;
    if (!lastRound) {
      // next round
      if (cfg.restAfterRound > 0) {
        return { 
            ...st, 
            phase: "restRound", 
            round: st.round + 1, 
            index: 0, 
            remaining: cfg.restAfterRound 
        };
      }

      const ex = cfg.main[0];

      return { 
        ...st, 
        phase: "work", 
        round: st.round + 1, 
        index: 0, 
        remaining: cfg.mode === "guided" ? workSeconds(ex) : 0 
      };
    }

    // Switch to finisher if enabled
    if (cfg.includeFinisher && cfg.finisher?.length) {
      const ex = cfg.finisher[0];
      return { 
        ...st, 
        inFinisher: true, 
        phase: "work", 
        index: 0, 
        remaining: cfg.mode === "guided" ? workSeconds(ex, 60) : 0 
      };
    }

    return { 
        ...st, 
        phase: "done", 
        remaining: 0 
    };
  }

  // End of finisher
  return { 
    ...st, 
    phase: "done", 
    remaining: 0 
  };
}
