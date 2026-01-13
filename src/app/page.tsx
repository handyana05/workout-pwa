"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PLANS } from "@/lib/workouts/plans";
import type { WorkoutPlan } from "@/lib/workouts/types";
import {
  addSession,
  clearHistory,
  getPolicy,
  loadHistory,
  loadSettings,
  saveSettings,
  setPolicy,
  type Settings,
  type StoragePolicy,
} from "@/lib/storagePolicy";
import { advance, currentExercise, initialState, startWorkout, type EngineConfig, type EngineState } from "@/lib/engine/workoutEngine";
import FrameSequence from "@/components/FrameSequence";
import Button from "@/components/Button";

function fmt(sec: number) {
  sec = Math.max(0, Math.floor(sec));
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export default function Page() {
  const defaultPlan = PLANS[0];
  const defaultSettings: Settings = {
    planId: defaultPlan.id,
    rounds: defaultPlan.defaults.rounds,
    restBetween: defaultPlan.defaults.restBetween,
    restAfterRound: defaultPlan.defaults.restAfterRound,
    mode: defaultPlan.defaults.mode,
    includeFinisher: !!defaultPlan.defaults.includeFinisherByDefault,
  };

  const [policyState, setPolicyState] = useState<StoragePolicy>("settings");
  const [settings, setSettingsState] = useState<Settings>(defaultSettings);
  const [history, setHistory] = useState(loadHistory());

  const [paused, setPaused] = useState(false);
  const [st, setSt] = useState<EngineState>(initialState());

  const tickRef = useRef<number | null>(null);

  const plan: WorkoutPlan = useMemo(
    () => PLANS.find((p) => p.id === settings.planId) ?? defaultPlan,
    [settings.planId, defaultPlan]
  );

  const cfg: EngineConfig = useMemo(
    () => ({
      rounds: settings.rounds,
      restBetween: settings.restBetween,
      restAfterRound: settings.restAfterRound,
      mode: settings.mode,
      includeFinisher: settings.includeFinisher,
      main: plan.main,
      finisher: plan.finisher,
    }),
    [settings, plan]
  );

  const ex = useMemo(() => currentExercise(cfg, st), [cfg, st]);

  // initial load
  useEffect(() => {
    const p = getPolicy();
    setPolicyState(p);
    setSettingsState(loadSettings(defaultSettings));
    setHistory(loadHistory());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // persist settings (only if policy allows)
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // timer loop
  useEffect(() => {
    if (tickRef.current) window.clearInterval(tickRef.current);
    if (st.phase === "idle" || st.phase === "done") return;

    tickRef.current = window.setInterval(() => {
      if (paused) return;

      // manual mode: only count rests
      const isRest = st.phase === "restBetween" || st.phase === "restRound";
      if (settings.mode === "manual" && !isRest) return;

      setSt((prev) => {
        const nextRemaining = prev.remaining - 1;
        if (nextRemaining <= 0) return advance(cfg, { ...prev, remaining: 0 });
        return { ...prev, remaining: nextRemaining };
      });
    }, 1000);

    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [st.phase, paused, settings.mode, cfg]);

  function start() {
    setPaused(false);
    setSt(startWorkout(cfg));
  }

  function next() {
    setSt((prev) => advance(cfg, prev));
  }

  function reset() {
    setPaused(false);
    setSt(initialState());
  }

  function changePolicy(p: StoragePolicy) {
    setPolicy(p);
    setPolicyState(p);
    setSettingsState(loadSettings(defaultSettings));
    setHistory(loadHistory());
  }

  function saveSessionNow() {
    addSession({
      id: String(Date.now()),
      dateISO: new Date().toISOString(),
      planId: settings.planId,
      effort: 7,
    });
    setHistory(loadHistory());
  }

  return (
    <main style={{ maxWidth: 780, margin: "0 auto", padding: 16, fontFamily: "system-ui" }}>
      <h1 style={{ marginTop: 0 }}>Starter Package</h1>

      {/* Policy */}
      <section style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Storage</h2>
        <p style={{ opacity: 0.75, marginTop: 6 }}>Current: <b>{policyState}</b></p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => changePolicy("none")} disabled={policyState === "none"}>None</button>
          <button onClick={() => changePolicy("settings")} disabled={policyState === "settings"}>Settings only</button>
          <button onClick={() => changePolicy("last7")} disabled={policyState === "last7"}>Last 7</button>
        </div>
      </section>

      {/* Plan + settings */}
      <section style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Plan</h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginTop: 10 }}>
          <label>
            Plan
            <select value={settings.planId} 
              className="w-full bg-white text-black border border-gray-300 rounded px-2 py-1"
              onChange={(e) => setSettingsState({ ...settings, planId: e.target.value })} style={{ width: "100%" }}>
              {PLANS.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>

          <label>
            Rounds
            <input type="number" min={1} max={10} value={settings.rounds}
              className="w-full bg-white text-black border border-gray-300 rounded px-2 py-1"
              onChange={(e) => setSettingsState({ ...settings, rounds: Number(e.target.value) })} style={{ width: "100%" }} />
          </label>

          <label>
            Rest between (sec)
            <input type="number" min={0} max={300} value={settings.restBetween}
              className="w-full bg-white text-black border border-gray-300 rounded px-2 py-1"
              onChange={(e) => setSettingsState({ ...settings, restBetween: Number(e.target.value) })} style={{ width: "100%" }} />
          </label>

          <label>
            Rest after round (sec)
            <input type="number" min={0} max={600} value={settings.restAfterRound}
              className="w-full bg-white text-black border border-gray-300 rounded px-2 py-1"
              onChange={(e) => setSettingsState({ ...settings, restAfterRound: Number(e.target.value) })} style={{ width: "100%" }} />
          </label>

          <label>
            Mode
            <select value={settings.mode} 
              className="w-full bg-white text-black border border-gray-300 rounded px-2 py-1"
              onChange={(e) => setSettingsState({ ...settings, mode: e.target.value as Settings["mode"] })} style={{ width: "100%" }}>
              <option value="guided">Guided</option>
              <option value="manual">Manual</option>
            </select>
          </label>

          <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 22 }}>
            <input
              type="checkbox"
              checked={settings.includeFinisher}
              className="w-full bg-white text-black border border-gray-300 rounded px-2 py-1"
              onChange={(e) => setSettingsState({ ...settings, includeFinisher: e.target.checked })}
            />
            Add Kegels finisher
          </label>
        </div>
      </section>

      {/* Player */}
      <section style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12, marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>Now</h2>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", opacity: 0.85, marginTop: 8 }}>
          <div>Status: <b>{st.phase}</b></div>
          <div>Round: <b>{st.round}/{settings.rounds}</b></div>
          <div>Step: <b>{st.index + 1}/{(st.inFinisher ? (cfg.finisher?.length ?? 0) : cfg.main.length) || 1}</b></div>
        </div>

        <div style={{ fontSize: 22, fontWeight: 800, marginTop: 10 }}>
          {st.phase === "work" ? ex?.name : st.phase === "idle" ? "Press Start" : st.phase === "done" ? "Finished ✅" : "Rest"}
        </div>
        <div style={{ opacity: 0.8 }}>{st.phase === "work" ? ex?.target : ""}</div>

        <div style={{ fontSize: 44, fontWeight: 900, margin: "10px 0" }}>{fmt(st.remaining)}</div>

        {st.phase === "work" && ex?.media?.type === "frames" && (
          <div style={{ display: "flex", justifyContent: "center" }}>
            <FrameSequence exerciseId={ex.media.exerciseId} />
          </div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
          <Button 
            onClick={start} 
            variant="primary"
            disabled={!(st.phase === "idle" || st.phase === "done")}
          >
            Start
          </Button>
          <Button 
            onClick={() => setPaused((p) => !p)}  
            disabled={st.phase === "idle" || st.phase === "done"}
          >
            {paused ? "Resume" : "Pause"}
          </Button>
          <Button 
            onClick={next} 
            disabled={st.phase === "idle" || st.phase === "done"}
          >
            Next
          </Button>
          <Button 
            onClick={reset} 
            variant="danger"
            disabled={st.phase === "idle"}
          >
            Reset
          </Button>
        </div>
      </section>

      {/* History */}
      {policyState === "last7" && (
        <section style={{ border: "1px solid #ddd", borderRadius: 12, padding: 12 }}>
          <h2 style={{ margin: 0 }}>Last 7 sessions</h2>
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <button onClick={saveSessionNow}>Save session</button>
            <button onClick={() => { clearHistory(); setHistory([]); }}>Clear</button>
          </div>
          <ul style={{ marginTop: 10 }}>
            {history.slice().reverse().map((h) => (
              <li key={h.id}>{new Date(h.dateISO).toLocaleDateString()} — effort {h.effort}/10</li>
            ))}
            {!history.length && <li style={{ opacity: 0.7 }}>No sessions saved yet.</li>}
          </ul>
        </section>
      )}
    </main>
  );
}
