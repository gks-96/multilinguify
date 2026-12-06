import { useRef, useState } from "react";
import { StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { GlobalStyles } from "../../constants/colors";
import Card from "../ui/Card";
import IconButton from "../ui/IconButton";
import { createWebWavRecorder } from "../../util/webWavRecorder";

const WEB_SPEECH_AUDIO = {
  audioEncoding: "LINEAR16",
  sampleRateHertz: 44100,
  audioChannelCount: 2,
};

const CharacterAudio = ({ onSubmit, say }) => {
  const recorderRef = useRef(null);
  if (recorderRef.current == null) {
    recorderRef.current = createWebWavRecorder();
  }

  const [recording, setRecording] = useState(false);
  const [clip, setClip] = useState("");
  const [uploadError, setUploadError] = useState(false);

  async function startRecording() {
    try {
      setUploadError(false);
      setClip("");
      await recorderRef.current.start();
      setRecording(true);
    } catch (err) {
      setRecording(false);
      console.error("Failed to start recording", err);
    }
  }

  async function stopRecording() {
    try {
      setUploadError(false);
      const encoded = await recorderRef.current.stop();
      setClip(encoded);
      setRecording(false);
    } catch (err) {
      setRecording(false);
      console.error("Failed to stop recording", err);
    }
  }

  function upload() {
    if (recording || !clip) {
      setUploadError(true);
      return;
    }

    onSubmit({
      encodedAudio: clip,
      ...WEB_SPEECH_AUDIO,
    });
  }

  return (
    <SafeAreaView style={styles.container}>
      {say ? <Text style={styles.say}>Say {say}</Text> : null}
      {recording ? (
        <Text style={styles.message}> Recording your sound !</Text>
      ) : null}
      {uploadError ? (
        <Text style={styles.errorMessage}>
          Please record first before uploading !
        </Text>
      ) : null}
      <Card cardStyle={styles.buttons}>
        {recording ? (
          <IconButton
            icon={"stop"}
            color={GlobalStyles.colors.huskyGold}
            size={36}
            onPress={() => stopRecording()}
          />
        ) : (
          <IconButton
            icon={"megaphone-sharp"}
            color={GlobalStyles.colors.huskyGold}
            size={36}
            onPress={() => startRecording()}
          />
        )}
        <IconButton
          icon="cloud-upload"
          color={GlobalStyles.colors.huskyGold}
          size={36}
          onPress={() => upload()}
        />
      </Card>
    </SafeAreaView>
  );
};

export default CharacterAudio;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 4,
    marginBottom: 36,
    borderColor: GlobalStyles.colors.huskyPurple,
    borderWidth: 2,
    borderRadius: 4,
    flex: 1,
    justifyContent: "flex-end",
  },
  say: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
  },
  errorMessage: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    color: "red",
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
});
