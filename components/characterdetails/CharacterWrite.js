import React, { forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Canvas, Path, useCanvasRef } from "@shopify/react-native-skia";
import { SafeAreaView } from "react-native-safe-area-context";

import { GlobalStyles } from "../../constants/colors";
import Card from "../ui/Card";
import IconButton from "../ui/IconButton";

const STROKE_WIDTH = 16;

function CharacterWrite({ onSubmit }, ref) {
  const [hasDrawn, setHasDrawn] = useState(true);
  const [strokes, setStrokes] = useState([]);
  const [live, setLive] = useState("");
  const liveRef = useRef("");
  const canvasRef = useCanvasRef();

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
      onSubmit(encodedImage);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {!hasDrawn && (
        <Text style={styles.errorText}>Please Draw Before Submitting!</Text>
      )}
      <GestureDetector gesture={pan}>
        <View style={styles.canvas}>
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
  },
});
