# Multilinguify

Multilinguify is a practice app for the characters of English, Punjabi, and Hindi. You pick a language and a mode, then practice one character at a time by drawing it or saying it. A separate scoring service checks the attempt and returns feedback.

The app is one Expo project. The same screens run on iOS, Android, and the web. The scoring service is not in this repository.

## Try the browser demo

Open [https://multilinguify-web-tkbdrbegdq-uc.a.run.app](https://multilinguify-web-tkbdrbegdq-uc.a.run.app) in Chrome.

Sign in with `rds` / `rds`, `aman` / `aman`, or `admin` / `admin`. That check happens in the app. It is not a server account.

## Screens

| Sign in | Choose a language and a mode |
| --- | --- |
| ![Sign-in screen, with username and password fields](docs/images/login.png) | ![Language choices English, Punjabi, and Hindi, then Write or Audio](docs/images/language-write.png) |

| Character list | Draw a character | Say a character |
| --- | --- | --- |
| ![English letters A through Z](docs/images/characters.png) | ![Writing practice for the letter A, with a stroke on the canvas](docs/images/write.png) | ![Speaking practice for the letter A, prompting Say ay](docs/images/speak.png) |

On the writing screen, the gold buttons undo the last stroke, clear the canvas, and send the drawing. On the speaking screen, the megaphone starts and stops the recording, and the cloud button sends it. The prompt, such as "Say ay", comes from `constants/character.js`.

## Flow

```mermaid
flowchart TD
  signIn[Sign in] --> choose[Choose a language and Write or Audio]
  choose --> list[Open the character list]
  list --> practice[Practice the selected character]
  practice --> next[Move to the previous or next character]
```

English has 26 letters. Punjabi has 35 Gurmukhi letters. Hindi has 36 Devanagari consonants. The lists live in `constants/character.js`.

## How a practice attempt is scored

```mermaid
flowchart LR
  app[Expo app]
  api[Scoring service]
  vision[Cloud Vision]
  speech[Speech-to-Text]
  app -->|drawing| api
  app -->|recording| api
  api --> vision
  api --> speech
```

`util/http.js` posts the attempt to `EXPO_PUBLIC_BACKEND_URL`:

- Writing sends the canvas image to `{language}/validate/write`.
- Speaking sends the recording to `{language}/validate/audio`.

The base URL must end with `/multilinguify/lang/`. The public scoring service is `https://multilinguify-tkbdrbegdq-uc.a.run.app/multilinguify/lang/`.

## Run it on a phone

Use Node 22.13 or newer.

```bash
nvm use 22
cp .env.example .env.local
npm install
npm start
```

`.env.local` is gitignored. Put one `EXPO_PUBLIC_BACKEND_URL` in it:

- `http://127.0.0.1:8080/multilinguify/lang/` for the iOS simulator talking to a scoring service on this Mac.
- `http://<this Mac's LAN address>:8080/multilinguify/lang/` for a phone on the same Wi-Fi.
- The Cloud Run URL above to use the public scoring service.

Stop Metro and run `npm start` again after you change the URL. A reload inside the app does not pick up the new value. `npm start` opens Expo Go through a tunnel.

## Project layout

| Path | What it is |
| --- | --- |
| `screens/` | Sign-in, language, character list, and practice screens |
| `components/characterdetails/CharacterWrite.js` | Drawing canvas |
| `components/characterdetails/CharacterAudio.js` | Phone recording |
| `components/characterdetails/CharacterAudio.web.js` | Browser recording |
| `util/http.js` | Calls to the scoring service |
| `constants/character.js` | Letters and accepted pronunciations |
| `App.web.js` | Loads the browser drawing engine, then the app |
| `web/` | nginx image for the public browser demo |

## Publish a new browser build

A git push does not update the public site. Export the web app, then deploy the `multilinguify-web` Cloud Run service. That redeploy keeps the same site address.

The browser drawing canvas requests `/canvaskit.wasm`. Copy it into `public/` before the export. That file is gitignored, and the phone apps do not use it.

```bash
nvm use 22
mkdir -p public
cp node_modules/canvaskit-wasm/bin/full/canvaskit.wasm public/canvaskit.wasm
EXPO_PUBLIC_BACKEND_URL="https://multilinguify-tkbdrbegdq-uc.a.run.app/multilinguify/lang/" \
  npx expo export --platform web
```

`web/Dockerfile` serves the exported `dist/` folder with nginx. Build that image and deploy it to Cloud Run service `multilinguify-web` in project `multilinguify`, region `us-central1`.
