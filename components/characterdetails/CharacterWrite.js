import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Canvas, Path, useCanvasRef } from "@shopify/react-native-skia";
import { SafeAreaView } from "react-native-safe-area-context";

import { GlobalStyles } from "../../constants/colors";
import Card from "../ui/Card";
import IconButton from "../ui/IconButton";

const STROKE_WIDTH = 16;

function CharacterWrite({ character, onSubmit }, ref) {
  const [hasDrawn, setHasDrawn] = useState(true);
  const [trace, setTrace] = useState(false);
  const [strokes, setStrokes] = useState([]);
  const [live, setLive] = useState("");
  const [guideSize, setGuideSize] = useState(260);
  const liveRef = useRef("");
  const canvasRef = useCanvasRef();

  function onCanvasLayout(event) {
    const next = Math.round(event.nativeEvent.layout.height * 0.92);
    if (next > 0) {
      setGuideSize((current) => (current === next ? current : next));
    }
  }

  function clearCanvas() {
    setHasDrawn(true);
    liveRef.current = "";
    setLive("");
    setStrokes([]);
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
      onSubmit(encodedImage, trace ? "trace" : "freehand");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.modes}>
        <Pressable
          style={[styles.mode, !trace && styles.modeOn]}
          onPress={() => setTrace(false)}
          accessibilityRole="button"
          accessibilityState={{ selected: !trace }}
        >
          <Text style={[styles.modeLabel, !trace && styles.modeLabelOn]}>Freehand</Text>
        </Pressable>
        <Pressable
          style={[styles.mode, trace && styles.modeOn]}
          onPress={() => setTrace(true)}
          accessibilityRole="button"
          accessibilityState={{ selected: trace }}
        >
          <Text style={[styles.modeLabel, trace && styles.modeLabelOn]}>Trace</Text>
        </Pressable>
      </View>
      {!hasDrawn && (
        <Text style={styles.errorText}>Please Draw Before Submitting!</Text>
      )}
      <GestureDetector gesture={pan}>
        <View style={styles.canvas} onLayout={onCanvasLayout}>
          {trace && character ? (
            <View pointerEvents="none" style={styles.ghostWrap}>
              <Text style={[styles.ghost, { fontSize: guideSize, lineHeight: guideSize }]}>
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
    fontSize: 15,
  },
  modeLabelOn: {
    color: "white",
  },
  // The guide sits behind the Skia canvas. Send photographs only that canvas.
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
