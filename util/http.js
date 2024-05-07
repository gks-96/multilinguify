import axios from "axios";

// const BACKEND_URL = "https://react-native-b087d-default-rtdb.firebaseio.com";
// const BACKEND_URL = "ht/tp://192.168.12.118:8080/multilinguify/lang/";
const BACKEND_URL = "http://192.168.12.118:8080/multilinguify/lang/";
//  TODO: change the backend url to multilinguify/lang/{lang}/validate/
//
export async function validateWrite(encodedImage, selectedLang) {
  const path = `${selectedLang}/validate/write`;
  const url = BACKEND_URL + path;

  console.log(url);

  try {
    let response = await axios.post(url, {
      drawnImage: encodedImage,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.error);
    }
  } catch (e) {
    return { error: e.message || "Error in fetching response" };
  }
}

export async function validateAudio(encodedAudio, selectedLang) {
  // let success = {
  //   percentageAccuracy: 0.64,
  // };
  // return Promise.resolve(success);

  // const path = "/api/punjabi/sound/verify/gcp"; // speak
  const path = `${selectedLang}/validate/audio`;
  const url = BACKEND_URL + path;
  console.log(url);
  // console.log(encodedImage);
  try {
    let response = await axios.post(url, {
      encodedAudio: encodedAudio,
    });

    if (response.status === 200) {
      return response.data;
    } else {
      throw new Error(response.data.error);
    }
  } catch (e) {
    console.log(e);
    return { error: e.message || "Error in fetching response" };
  }
}
