"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { ExerciseId } from "@/lib/workouts/types";

const FIT_MODE: Record<ExerciseId, "cover" | "contain"> = {
  pushups: "contain",
  plank: "contain",
  squats: "contain",
  highknees: "contain",
  burpees: "contain",
  kegels: "contain",
};

const POSITION: Record<ExerciseId, string> = {
  pushups: "50% 50%",
  squats: "50% 50%",
  plank: "50% 50%",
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

export default function FrameSequence({ exerciseId }: { exerciseId: ExerciseId }) {
  const src = `/frames/${exerciseId}/1.png`;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 420,
        aspectRatio: "3 / 2",
        position: "relative",   // ✅ ADD THIS
        marginTop: 10,
        borderRadius: 16,
        overflow: "hidden",
        border: "1px solid #ddd",
        background: "#f0f0f0",
      }}
    >
      <Image
        src={src}
        alt={`${exerciseId} demo`}
        fill
        unoptimized
        sizes="(max-width: 768px) 92vw, 420px"
        style={{ objectFit: "contain" }}
      />
    </div>
  );
}
