import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Canvas, Path, useCanvasRef } from "@shopify/react-native-skia";
import { SafeAreaView } from "react-native-safe-area-context";

import { GlobalStyles } from "../../constants/colors";
import { letterOutline, strokeGuide } from "../../constants/punjabi-strokes";
import Card from "../ui/Card";
import IconButton from "../ui/IconButton";
import StrokeCanvas from "./StrokeCanvas";

const STROKE_WIDTH = 16;
const MODES = [
  { id: "freehand", label: "Freehand" },
  { id: "trace", label: "Trace" },
  { id: "strokes", label: "Strokes" },
];

function CharacterWrite({ character, onSubmit, mode, onModeChange }, ref) {
  const [hasDrawn, setHasDrawn] = useState(true);
  const [internalMode, setInternalMode] = useState("freehand");
  const [strokes, setStrokes] = useState([]);
  const [live, setLive] = useState("");
  const [guideSize, setGuideSize] = useState(260);
  const liveRef = useRef("");
  const canvasRef = useCanvasRef();
  const writeMode = mode ?? internalMode;
  const writeModeRef = useRef(writeMode);
  writeModeRef.current = writeMode;
  const guideStrokes = writeMode === "strokes" ? strokeGuide(character) : null;
  const guideKey = `${character ?? ""}:${writeMode}`;
  const [guideSeen, setGuideSeen] = useState(guideKey);
  const [guideStep, setGuideStep] = useState(0);
  if (guideSeen !== guideKey) {
    setGuideSeen(guideKey);
    setGuideStep(0);
  }

  function selectMode(next) {
    if (onModeChange) {
      onModeChange(next);
    } else {
      setInternalMode(next);
    }
  }

  function onCanvasLayout(event) {
    const { width, height } = event.nativeEvent.layout;
    const next = Math.round(Math.min(width, height) * 0.78);
    if (next > 0) {
      setGuideSize((current) => (current === next ? current : next));
    }
  }

  function clearCanvas() {
    setHasDrawn(true);
    liveRef.current = "";
    setLive("");
    setStrokes([]);
    setGuideStep(0);
  }

  useImperativeHandle(ref, () => ({
    resetCanvas() {
      clearCanvas();
    },
  }));

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .onBegin((event) => {
          liveRef.current = `M ${event.x} ${event.y}`;
          setLive(liveRef.current);
        })
        .onUpdate((event) => {
          liveRef.current += ` L ${event.x} ${event.y}`;
          setLive(liveRef.current);
        })
        .onEnd(() => {
          if (liveRef.current) {
            const finished = liveRef.current;
            setStrokes((previous) => [...previous, finished]);
            if (writeModeRef.current === "strokes") {
              setGuideStep((step) => step + 1);
            }
          }
          liveRef.current = "";
          setLive("");
        })
        .runOnJS(true),
    []
  );

  function undoHandler() {
    setHasDrawn(true);
    liveRef.current = "";
    setLive("");
    setStrokes((previous) => previous.slice(0, -1));
    if (writeMode === "strokes") {
      setGuideStep((step) => Math.max(0, step - 1));
    }
  }

  function submitHandler() {
    if (strokes.length === 0 && liveRef.current.length === 0) {
      setHasDrawn(false);
      return;
    }

    const encodedImage = canvasRef.current
      ?.makeImageSnapshot()
      ?.encodeToBase64();
    if (encodedImage) {
      onSubmit(encodedImage, writeMode);
    }
  }

  const showLetter = writeMode === "trace" && character;
  const guideLesson =
    guideStrokes && guideStrokes.length > 0
      ? {
          strokes: guideStrokes,
          outline: letterOutline(character),
          index: 0,
          progress: 0,
          resting: false,
        }
      : null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.modes}>
        {MODES.map((item) => {
          const selected = writeMode === item.id;
          return (
            <Pressable
              key={item.id}
              style={[styles.mode, selected && styles.modeOn]}
              onPress={() => selectMode(item.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.modeLabel, selected && styles.modeLabelOn]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {!hasDrawn && (
        <Text style={styles.errorText}>Please Draw Before Submitting!</Text>
      )}
      <GestureDetector gesture={pan}>
        <View style={styles.canvas} onLayout={onCanvasLayout}>
          {guideLesson ? (
            <StrokeCanvas lesson={guideLesson} step={guideStep} />
          ) : null}
          {showLetter ? (
            <View pointerEvents="none" style={styles.ghostWrap}>
              <Text style={[styles.ghost, { fontSize: guideSize }]}>
                {character}
              </Text>
            </View>
          ) : null}
          <Canvas ref={canvasRef} style={StyleSheet.absoluteFill}>
            {strokes.map((path, index) => (
              <Path
                key={`${index}-${path.length}`}
                path={path}
                style="stroke"
                strokeWidth={STROKE_WIDTH}
                color={GlobalStyles.colors.huskyPurple}
                strokeCap="round"
                strokeJoin="round"
              />
            ))}
            {live ? (
              <Path
                path={live}
                style="stroke"
                strokeWidth={STROKE_WIDTH}
                color={GlobalStyles.colors.huskyPurple}
                strokeCap="round"
                strokeJoin="round"
              />
            ) : null}
          </Canvas>
        </View>
      </GestureDetector>

      <Card cardStyle={styles.buttons}>
        <IconButton
          icon={"arrow-undo-circle"}
          color={GlobalStyles.colors.huskyGold}
          size={36}
          onPress={undoHandler}
        />
        <IconButton
          icon={"trash-sharp"}
          color={GlobalStyles.colors.huskyGold}
          size={36}
          onPress={clearCanvas}
        />
        <IconButton
          icon={"send"}
          color={GlobalStyles.colors.huskyGold}
          size={36}
          onPress={submitHandler}
        />
      </Card>
    </SafeAreaView>
  );
}

export default forwardRef(CharacterWrite);

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 4,
    marginBottom: 36,
    borderColor: GlobalStyles.colors.huskyPurple,
    borderWidth: 2,
    borderRadius: 4,
    flex: 1,
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    margin: 12,
    textAlign: "center",
    fontWeight: "bold",
  },
  canvas: {
    flex: 1,
    overflow: "hidden",
  },
  modes: {
    flexDirection: "row",
    marginHorizontal: 8,
    marginTop: 8,
    borderWidth: 2,
    borderColor: GlobalStyles.colors.huskyPurple,
    borderRadius: 20,
    overflow: "hidden",
  },
  mode: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    backgroundColor: "white",
  },
  modeOn: {
    backgroundColor: GlobalStyles.colors.huskyPurple,
  },
  modeLabel: {
    color: GlobalStyles.colors.huskyPurple,
    fontWeight: "700",
    fontSize: 13,
  },
  modeLabelOn: {
    color: "white",
  },
  // The trace letter sits outside the ink canvas, so Send does not photograph it.
  ghostWrap: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  ghost: {
    color: "rgba(50, 0, 110, 0.18)",
    textAlign: "center",
    includeFontPadding: false,
  },
});
