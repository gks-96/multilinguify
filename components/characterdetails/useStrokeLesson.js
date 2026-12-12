import { useEffect, useState } from "react";

import { letterOutline, strokeGuide } from "../../constants/punjabi-strokes";

const FRAME_MS = 32;
const DRAW_MS = 1000;
const GAP_MS = 380;
const REST_MS = 800;
const RESET = { index: 0, progress: 0, resting: false };

export function useStrokeLesson(character, active) {
  const strokes = strokeGuide(character);
  const outline = letterOutline(character);
  const token = `${character ?? ""}:${active ? 1 : 0}`;
  const [seen, setSeen] = useState(token);
  const [frame, setFrame] = useState(RESET);

  if (seen !== token) {
    setSeen(token);
    setFrame(RESET);
  }

  useEffect(() => {
    if (!active || !strokes || strokes.length === 0) {
      return undefined;
    }

    let index = 0;
    let progress = 0;
    let mode = "draw";
    let left = DRAW_MS;

    const id = setInterval(() => {
      left -= FRAME_MS;
      if (mode === "draw") {
        progress = left <= 0 ? 1 : 1 - left / DRAW_MS;
        if (left <= 0) {
          progress = 1;
          if (index >= strokes.length - 1) {
            mode = "rest";
            left = REST_MS;
          } else {
            index += 1;
            progress = 0;
            mode = "gap";
            left = GAP_MS;
          }
        }
      } else if (left <= 0) {
        if (mode === "rest") {
          index = 0;
          progress = 0;
        }
        mode = "draw";
        left = DRAW_MS;
        progress = 0;
      }

      setFrame({ index, progress, resting: mode === "rest" });
    }, FRAME_MS);

    return () => clearInterval(id);
  }, [active, character, strokes]);

  if (!active || !strokes) {
    return null;
  }

  return {
    strokes,
    outline,
    index: Math.min(frame.index, strokes.length - 1),
    progress: frame.progress,
    resting: frame.resting,
  };
}
