"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import type { ExerciseId } from "@/lib/workouts/types";

export default function FrameSequence({
  exerciseId,
  frameCount = 4,
  fps = 3,
  playing = true,
  width = 420,
  height = 240,
}: {
  exerciseId: ExerciseId;
  frameCount?: number;
  fps?: number;
  playing?: boolean;
  width?: number;
  height?: number;
}) {
  const frames = useMemo(
    () =>
      Array.from(
        { length: frameCount },
        (_, i) => `/frames/${exerciseId}/${i + 1}.png`
      ),
    [exerciseId, frameCount]
  );

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!playing) return;

    const ms = Math.max(150, Math.round(1000 / fps));
    const t = window.setInterval(() => {
      setIdx((v) => (v + 1) % frames.length);
    }, ms);

    return () => window.clearInterval(t);
  }, [playing, fps, frames.length]);

  // Reset frame safely when exercise changes
  useEffect(() => {
    const t = window.setTimeout(() => setIdx(0), 0);
    return () => window.clearTimeout(t);
  }, [exerciseId]);

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 12,
        overflow: "hidden",
        border: "1px solid #ddd",
        background: "#f4f4f4",
      }}
    >
      <Image
        key={exerciseId}
        src={frames[idx]}
        alt={`${exerciseId} demo`}
        width={width}
        height={height}
        unoptimized   // Disables Next.js image pipeline
        priority={false}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
      />
    </div>
  );
}
