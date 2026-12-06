import { useState } from "react";
import { Platform, StyleSheet, Text } from "react-native";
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

const PCM_WAV = {
  ...RecordingPresets.HIGH_QUALITY,
  extension: ".wav",
  sampleRate: 44100,
  numberOfChannels: 2,
  bitRate: 1411200,
  ios: {
    ...RecordingPresets.HIGH_QUALITY.ios,
    extension: ".wav",
    outputFormat: IOSOutputFormat.LINEARPCM,
    sampleRate: 44100,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: "audio/wav",
    bitsPerSecond: 128000,
  },
};

// Android MediaRecorder has no 16-bit PCM WAV. AMR-WB is mono 16 kHz audio
// that Cloud Speech-to-Text accepts as AMR_WB.
const AMR_WB = {
  ...RecordingPresets.HIGH_QUALITY,
  extension: ".awb",
  sampleRate: 16000,
  numberOfChannels: 1,
  bitRate: 23850,
  android: {
    extension: ".awb",
    outputFormat: "amrwb",
    audioEncoder: "amr_wb",
    sampleRate: 16000,
  },
};

const recordingOptions = Platform.OS === "android" ? AMR_WB : PCM_WAV;

const speechAudioFormat =
  Platform.OS === "android"
    ? {
        audioEncoding: "AMR_WB",
        sampleRateHertz: 16000,
        audioChannelCount: 1,
      }
    : {
        audioEncoding: "LINEAR16",
        sampleRateHertz: 44100,
        audioChannelCount: 2,
      };

const CharacterAudio = ({ onSubmit, say }) => {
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
      onSubmit({
        encodedAudio: audioBase64,
        ...speechAudioFormat,
      });
    } catch (e) {
      console.log(e);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {say ? <Text style={styles.say}>Say {say}</Text> : null}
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
