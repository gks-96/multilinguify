import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import {
  AudioModule,
  IOSOutputFormat,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { File } from "expo-file-system";
import { SafeAreaView } from "react-native-safe-area-context";

import { GlobalStyles } from "../../constants/colors";
import Card from "../ui/Card";
import IconButton from "../ui/IconButton";

const recordingOptions = {
  ...RecordingPresets.HIGH_QUALITY,
  extension: ".wav",
  android: {
    extension: ".wav",
    outputFormat: "default",
    audioEncoder: "default",
  },
  ios: {
    ...RecordingPresets.HIGH_QUALITY.ios,
    extension: ".wav",
    outputFormat: IOSOutputFormat.LINEARPCM,
  },
  web: {
    mimeType: "audio/wav",
    bitsPerSecond: 128000,
  },
};

const CharacterAudio = ({ onSubmit }) => {
  const audioRecorder = useAudioRecorder(recordingOptions);
  const recorderState = useAudioRecorderState(audioRecorder);
  const [uri, setURI] = useState("");
  const [uploadError, setUploadError] = useState(false);

  async function startRecording() {
    try {
      setUploadError(false);
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted) {
        console.error("Microphone permission was not granted");
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  }

  async function stopRecording() {
    try {
      setUploadError(false);
      await audioRecorder.stop();
      await setAudioModeAsync({
        allowsRecording: false,
      });
      setURI(audioRecorder.uri ?? "");
    } catch (err) {
      console.error("Failed to stop recording", err);
    }
  }

  async function upload() {
    if (recorderState.isRecording) {
      setUploadError(true);
      return;
    }

    const recordingUri = audioRecorder.uri || uri;
    if (!recordingUri) {
      setUploadError(true);
      return;
    }

    try {
      const audioBase64 = await new File(recordingUri).base64();
      onSubmit(audioBase64);
    } catch (e) {
      console.log(e);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {recorderState.isRecording ? (
        <Text style={styles.message}> Recording your sound !</Text>
      ) : null}
      {uploadError ? (
        <Text style={styles.errorMessage}>
          Please record first before uploading !
        </Text>
      ) : null}
      <Card cardStyle={styles.buttons}>
        {recorderState.isRecording ? (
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
