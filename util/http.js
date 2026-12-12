import axios from "axios";

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

if (!BACKEND_URL) {
  throw new Error("Set EXPO_PUBLIC_BACKEND_URL in .env.local");
}
export async function validateWrite(encodedImage, selectedLang, details = {}) {
  const path = `${selectedLang}/validate/write`;
  const url = BACKEND_URL + path;

  console.log(url);

  try {
    let response = await axios.post(url, {
      drawnImage: encodedImage,
      expectedCharacter: details.expectedCharacter,
      writer: details.writer,
      mode: details.mode,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.error);
    }
  } catch (e) {
    e.message = "low accuracy , please try again";
    return { error: e.message || "Error in fetching response" };
  }
}

export async function validateAudio(encodedAudio, selectedLang, details = {}) {
  const path = `${selectedLang}/validate/audio`;
  console.log("selectedLang", selectedLang);
  const url = BACKEND_URL + path;
  console.log(url);
  try {
    let response = await axios.post(url, {
      encodedAudio: encodedAudio,
      expectedCharacter: details.expectedCharacter,
      spokenForms: details.spokenForms,
      audioEncoding: details.audioEncoding,
      sampleRateHertz: details.sampleRateHertz,
      audioChannelCount: details.audioChannelCount,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.error);
    }
  } catch (e) {
    console.log(e.message);
    const serverError = e.response?.data?.error;
    return { error: serverError || e.message || "Error in fetching response" };
  }
}
