import { useContext, useEffect, useRef, useState } from "react";
import {
  LanguageContext,
  SUPPORTEDMETHODLOGIES,
} from "../store/language-context";
import { AuthContext } from "../store/auth-context";

import CharacterDetailPanel from "../components/characterdetails/CharacterDetailPanel";
import CharacterWrite from "../components/characterdetails/CharacterWrite";
import { useStrokeLesson } from "../components/characterdetails/useStrokeLesson";
import { StyleSheet, Text, View } from "react-native";
import { spokenAttempt } from "../constants/character";
import { validateAudio, validateWrite } from "../util/http";
import LoadingOverlay from "../components/ui/LoadingOverlay";
import Banner from "../components/ui/Banner";
import CharacterAudio from "../components/characterdetails/CharacterAudio";

function CharacterDetailScreen() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmissionResponse, setShowSubmissionResponse] = useState(false);
  const [submissionResponse, setSubmissionResponse] = useState("");
  const [writeMode, setWriteMode] = useState("freehand");
  const ref = useRef();
  const languageCtx = useContext(LanguageContext);
  const authCtx = useContext(AuthContext);
  const selectedCharacter = languageCtx.courseDetails.selectedCharacter;
  const writing =
    languageCtx.courseDetails.methodology === SUPPORTEDMETHODLOGIES.WRITE;
  const lesson = useStrokeLesson(
    selectedCharacter?.char,
    writing && writeMode === "strokes"
  );

  useEffect(() => {
    ref.current?.resetCanvas();
    setShowSubmissionResponse(false);
    setSubmissionResponse("");
  }, []);

  function prevHandler() {
    ref.current?.resetCanvas();
    languageCtx.updatePrevChar(languageCtx.courseDetails.selectedCharacter);
  }

  function nextHandler() {
    ref.current?.resetCanvas();
    languageCtx.updateNextChar(languageCtx.courseDetails.selectedCharacter);
  }

  async function submitHandler(encodedImage, mode) {
    setIsSubmitting(true);

    try {
      const selected = languageCtx.courseDetails.selectedCharacter;
      const response = await validateWrite(
        encodedImage,
        languageCtx.courseDetails.course,
        {
          expectedCharacter: selected?.char,
          writer: authCtx.authState.userDetails?.userName,
          mode,
        }
      );
      console.log("response :", response);
      setSubmissionResponse(response);
    } catch {
      console.log(error);
      setSubmissionResponse(response);
    }

    setIsSubmitting(false);
    setShowSubmissionResponse(true);
    setTimer();
  }

  function setTimer() {
    setTimeout(() => {
      setShowSubmissionResponse(false);
    }, 5000);
  }

  async function audioSubmitHandler(audio) {
    setIsSubmitting(true);
    const selected = languageCtx.courseDetails.selectedCharacter;
    const spoken = spokenAttempt(
      languageCtx.courseDetails.course,
      selected?.char
    );

    try {
      const response = await validateAudio(
        audio.encodedAudio,
        languageCtx.courseDetails.course,
        {
          expectedCharacter: selected?.char,
          spokenForms: spoken.accepted,
          audioEncoding: audio.audioEncoding,
          sampleRateHertz: audio.sampleRateHertz,
          audioChannelCount: audio.audioChannelCount,
        }
      );
      console.log("reosibse", response);
      setSubmissionResponse(response);
    } catch {
      console.log("eror");
      setSubmissionResponse(response);
    }

    setIsSubmitting(false);
    setShowSubmissionResponse(true);
    setTimer();
  }

  if (isSubmitting) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <View style={styles.detailContainer}>
        <CharacterDetailPanel
          char={selectedCharacter.char}
          lesson={writing && writeMode === "strokes" ? lesson : null}
          onNextPress={nextHandler}
          onPrevPress={prevHandler}
        />
      </View>

      {showSubmissionResponse && (
        <View style={{ zIndex: 1, marginVertical: -40 }}>
          <Banner bannerResponse={submissionResponse} />
        </View>
      )}

      <View style={styles.writeContainer}>
        {languageCtx.courseDetails.methodology ===
          SUPPORTEDMETHODLOGIES.WRITE && (
          <CharacterWrite
            character={selectedCharacter?.char}
            onSubmit={submitHandler}
            mode={writeMode}
            onModeChange={setWriteMode}
            ref={ref}
          />
        )}

        {languageCtx.courseDetails.methodology ===
          SUPPORTEDMETHODLOGIES.AUDIO && (
          <CharacterAudio
            onSubmit={audioSubmitHandler}
            say={
              spokenAttempt(
                languageCtx.courseDetails.course,
                languageCtx.courseDetails.selectedCharacter?.char
              ).say
            }
          />
        )}
      </View>
    </>
  );
}

export default CharacterDetailScreen;

const styles = StyleSheet.create({
  detailContainer: {
    flex: 1,
  },
  writeContainer: {
    flex: 2,
  },
  status: {
    textAlign: "center",
  },
});
