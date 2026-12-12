import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Canvas, Circle, Path } from "@shopify/react-native-skia";

import { GlobalStyles } from "../../constants/colors";
import {
  letterFrame,
  mapPoint,
  partialPoints,
  pointsToSvg,
} from "../../constants/punjabi-strokes";

const PLAY_DONE = "rgba(50, 0, 110, 0.55)";
const GLYPH = "rgba(50, 0, 110, 0.34)";
const NEXT = "rgba(199, 153, 0, 0.95)";

function StrokeCanvas({ lesson, part = "both", step = null }) {
  const [box, setBox] = useState({ width: 0, height: 0 });

  function onLayout(event) {
    const { width, height } = event.nativeEvent.layout;
    setBox((current) =>
      current.width === width && current.height === height
        ? current
        : { width, height }
    );
  }

  if (!lesson) {
    return null;
  }

  const frame = letterFrame(box.width, box.height);
  const strokeWidth = Math.max(7, frame.side * 0.055);
  const drawn = [];
  const showGlyph = part !== "pen" && lesson.outline;
  const showPen = part !== "glyph";

  if (showGlyph && box.width > 0 && box.height > 0) {
    let glyph = "";
    lesson.outline.forEach((ring) => {
      const svg = pointsToSvg(ring.map((point) => mapPoint(frame, point)));
      if (svg) {
        glyph += `${svg} Z `;
      }
    });
    if (glyph) {
      drawn.push(
        <Path
          key="glyph"
          path={glyph}
          style="fill"
          fillType="evenOdd"
          color={GLYPH}
        />
      );
    }
  }

  function addPath(points, color, key) {
    const mapped = points.map((point) => mapPoint(frame, point));
    const path = pointsToSvg(mapped);
    if (!path || points.length < 2) {
      return;
    }
    drawn.push(
      <Path
        key={key}
        path={path}
        style="stroke"
        strokeWidth={strokeWidth}
        color={color}
        strokeCap="round"
        strokeJoin="round"
      />
    );
  }

  const guided = typeof step === "number";
  if (showPen && guided) {
    const done = Math.min(step, lesson.strokes.length);
    for (let i = 0; i < done; i += 1) {
      addPath(lesson.strokes[i], PLAY_DONE, `done-${i}`);
    }
    if (done < lesson.strokes.length) {
      addPath(lesson.strokes[done], NEXT, "next");
    }
  } else if (showPen) {
    const doneUntil = lesson.resting ? lesson.strokes.length : lesson.index;
    for (let i = 0; i < doneUntil; i += 1) {
      addPath(lesson.strokes[i], PLAY_DONE, `done-${i}`);
    }
    if (!lesson.resting) {
      addPath(
        partialPoints(lesson.strokes[lesson.index], lesson.progress),
        GlobalStyles.colors.huskyPurple,
        "active"
      );
    }
  }

  let tip = null;
  if (showPen && !guided && !lesson.resting && box.width > 0 && box.height > 0) {
    const partial = partialPoints(lesson.strokes[lesson.index], lesson.progress);
    const point = mapPoint(frame, partial[partial.length - 1]);
    tip = (
      <Circle
        cx={point.x}
        cy={point.y}
        r={Math.max(5, strokeWidth * 0.55)}
        color={GlobalStyles.colors.huskyGold}
      />
    );
  }

  return (
    <View
      pointerEvents="none"
      collapsable={false}
      style={StyleSheet.absoluteFill}
      onLayout={onLayout}
    >
      {box.width > 0 && box.height > 0 ? (
        <Canvas style={StyleSheet.absoluteFill}>
          {drawn}
          {tip}
        </Canvas>
      ) : null}
    </View>
  );
}

export default StrokeCanvas;
