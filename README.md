# Text to Speech App

Web app that converts text into speech. You type or paste some text, pick a language and a voice, click Generate Speech and then you can play the audio in the browser or download it as an MP3.

Built with React (Vite) for the frontend and Node.js + Express for the backend. For the TTS service it uses Google Translate TTS by default (free, no API key). ElevenLabs can also be used if you have an API key.

**Live demo:** https://web-development-text-to-speech-proj.vercel.app

**Backend API:** https://tts-server-ql5c.onrender.com/api/health

![screenshot](docs/screenshots/home.png)

## Features

- Text box with character count, word count and max length (500)
- Languages: English, Hindi, Gujarati, Marathi, Spanish, French, German
- Voices with different accents (US / UK / Australia / India English, Spain / Mexico Spanish, France / Canada French) and a slow speaking style. With ElevenLabs there are male and female voices.
- Audio player with play, pause, seek and volume
- Download the audio as MP3
- Clear button to reset the text
- Error messages for empty text, too long text, wrong voice/language, network errors, API errors etc.

## How it works

```
React app  --->  Express API (/api/tts)  --->  TTS service
   ^                     |
   |                     v
audio player  <---  /audio/<file>.mp3 (saved for 30 min)
```

1. The frontend sends `{ text, language, voice }` to `POST /api/tts`.
2. The backend validates everything again (does not trust the frontend), cleans the text and checks that the voice belongs to the language.
3. It calls the TTS provider. Google only accepts 200 characters per request, so longer text is split into parts and the mp3 parts are joined.
4. The audio is saved in `server/tmp/audio` with a random name and the backend returns `audioUrl`.
5. Old audio files are deleted after 30 minutes.

## Folder structure

```
text-to-speech/
├── client/
│   ├── src/
│   │   ├── components/   TextInput, LanguageSelector, VoiceSelector, GenerateButton,
│   │   │                 AudioPlayer, DownloadButton, ErrorMessage
│   │   ├── pages/        HomePage
│   │   ├── services/     api.js
│   │   └── App.jsx
│   └── package.json
├── server/
│   ├── controllers/
│   ├── routes/
│   ├── services/         ttsService + providers
│   ├── middleware/       validation, rate limit, error handler
│   ├── utils/
│   ├── tests/
│   ├── server.js
│   └── package.json
├── docs/API.md
├── postman/
├── .env.example
├── .gitignore
└── README.md
```

## Setup

You need Node.js 18 or newer.

```bash
git clone https://github.com/williamslois1122-hash/Web-Development-Text-To-Speech-Project.git
cd Web-Development-Text-To-Speech-Project
npm install
npm run install:all
cp .env.example .env
npm run dev
```

Frontend runs on http://localhost:5173 and backend on http://localhost:5000.

To run the tests:

```bash
npm test
```

The tests use a mock provider so they work without internet.

### Using ElevenLabs

In `.env` set:

```
TTS_PROVIDER=elevenlabs
TTS_API_KEY=your key
```

## Environment variables

The `.env` file is in the project root and is in `.gitignore` so it doesn't get pushed. The API key is only used in the backend, never in the React code.

- `PORT` - backend port (5000)
- `CORS_ORIGIN` - frontend url allowed by CORS (http://localhost:5173)
- `MAX_TEXT_LENGTH` - max characters (500)
- `TTS_PROVIDER` - `google` or `elevenlabs`
- `TTS_API_KEY`, `TTS_REGION`, `TTS_ENDPOINT` - provider settings
- `AUDIO_TTL_MINUTES` - how long audio files are kept (30)
- `RATE_LIMIT_MAX` / `TTS_RATE_LIMIT_MAX` - requests per minute per IP (60 / 10)
- `TRUST_PROXY` - set to true when deployed behind a proxy

For the frontend, `client/.env` can have `VITE_API_BASE_URL` with the backend url when deployed.

## API

Full details are in [docs/API.md](docs/API.md). Postman collection is in the `postman` folder.

- `GET /api/health` - check if the server is running
- `GET /api/config` - max text length etc.
- `GET /api/languages` - list of languages
- `GET /api/voices?language=en-US` - list of voices
- `POST /api/tts` - generate speech
- `GET /audio/:file` - get the audio (`?download=1` to download)

Example request:

```json
POST /api/tts
{
  "text": "Hello, welcome to the Text-to-Speech application.",
  "language": "en-US",
  "voice": "en-us-female"
}
```

Response:

```json
{
  "success": true,
  "audioUrl": "/audio/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed.mp3"
}
```

Status codes used: 200, 201, 400 (invalid input), 401 (API key problem), 403 (CORS), 404, 413, 415 (wrong content type), 429 (rate limit), 500, 503 (TTS service down).

## Security

- API key only on the server in `.env`
- All input validated on the backend, text is cleaned
- Rate limiting
- Max text length and request size limit
- CORS only allows the frontend url
- Helmet for security headers
- Audio files are temporary and have random names

## Testing

Frontend (manual): empty text, long text, changing language and voice, loading state, playing audio, download, clear, stopping the backend to see the network error.

API: import the Postman collection and run it. It has requests for all endpoints and the error cases.

## Deployment

- Frontend (Vercel): https://web-development-text-to-speech-proj.vercel.app
- Backend (Render): https://tts-server-ql5c.onrender.com

Backend on Render: the repo has a `render.yaml`, so on Render choose New > Blueprint and pick this repo. It uses root directory `server`, build `npm install`, start `npm start`. Set `CORS_ORIGIN` to the frontend url.

Frontend on Vercel: import the repo, set root directory to `client` (build `npm run build`, output `dist`). Set `VITE_API_BASE_URL` to the backend url.

Note: the free Render plan sleeps after 15 minutes without requests, so the first request after that can take about a minute.

## Database

No database is used (basic version). If speech history is added later, a table like `speech_history(id, user_id, text, language, voice, audio_url, created_at)` would work.
