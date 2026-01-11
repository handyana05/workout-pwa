"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { ExerciseId } from "@/lib/workouts/types";

const FIT_MODE: Record<ExerciseId, "cover" | "contain"> = {
  pushups: "cover",
  plank: "contain",
  squats: "contain",
  highknees: "contain",
  burpees: "contain",
  kegels: "contain",
};

const POSITION: Record<ExerciseId, string> = {
  pushups: "50% 50%", // shift right slightly → fixes left crop
  plank: "50% 50%",

  squats: "50% 50%",
  highknees: "50% 50%",
  burpees: "50% 50%",
  kegels: "50% 50%",
};

const VIEWPORT: Record<
  ExerciseId,
  { zoom: number; x: number; y: number }
> = {
  // x/y are focus points: 0% = left/top, 100% = right/bottom
  pushups:  { zoom: 1.15, x: 60, y: 55 }, // hides side mini-panels
  squats:   { zoom: 1.18, x: 65, y: 55 }, // reduces left label area
  plank:    { zoom: 1.00, x: 60, y: 55 },
  highknees:{ zoom: 1.18, x: 60, y: 55 },
  burpees:  { zoom: 1.18, x: 60, y: 55 },
  kegels:   { zoom: 1.12, x: 55, y: 50 },
};

export default function FrameSequence({
  exerciseId,
  frameCount = 4,
  fps = 3,
  playing = true,
}: {
  exerciseId: ExerciseId;
  frameCount?: number;
  fps?: number;
  playing?: boolean;
}) {
  const frames = useMemo(
    () => Array.from({ length: frameCount }, (_, i) => `/frames/${exerciseId}/${i + 1}.png`),
    [exerciseId, frameCount]
  );

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!playing || frames.length <= 1) {
        return;
    }

    const t = setInterval(() => {
        setIdx((v) => (v + 1) % frames.length);
    }, Math.max(150, 1000 / fps));

    return () => clearInterval(t);
  }, [playing, fps, frames.length]);


  useEffect(() => {
    const t = window.setTimeout(() => setIdx(0), 0);
    return () => window.clearTimeout(t);
  }, [exerciseId]);

  const vp = VIEWPORT[exerciseId];

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 520,
        aspectRatio: "3 / 2",
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid #ddd",
        background: "#fff",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `scale(${vp.zoom})`,
          transformOrigin: `${vp.x}% ${vp.y}%`,
        }}
      >
        <Image
          key={`${exerciseId}-${idx}`}
          src={frames[idx]}
          alt={`${exerciseId} demo`}
          fill
          unoptimized
          sizes="(max-width: 768px) 92vw, 520px"
          style={{
            objectFit: FIT_MODE[exerciseId],
            objectPosition: POSITION[exerciseId],
          }}
        />
      </div>
    </div>
  );
}
