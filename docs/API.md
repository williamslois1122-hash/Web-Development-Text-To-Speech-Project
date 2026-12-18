# API Documentation

Base URL (development): `http://localhost:5000`

All API responses are JSON. Errors always have this shape:

```json
{
  "success": false,
  "error": {
    "code": "EMPTY_TEXT",
    "message": "Text must not be empty."
  }
}
```

---

## GET /api/health

Checks that the server is running.

**Response `200`**

```json
{
  "status": "ok",
  "uptimeSeconds": 42,
  "timestamp": "2026-12-18T10:00:00.000Z",
  "provider": "Google Translate TTS"
}
```

---

## GET /api/config

Public settings the frontend needs. Never contains secrets.

**Response `200`**

```json
{
  "maxTextLength": 500,
  "provider": "Google Translate TTS",
  "audioFormat": "mp3",
  "audioTtlMinutes": 30
}
```

---

## GET /api/languages

Returns the languages supported by the active TTS provider.

**Response `200`**

```json
{
  "languages": [
    { "code": "en-US", "name": "English", "voiceCount": 5 },
    { "code": "hi-IN", "name": "Hindi", "voiceCount": 2 },
    { "code": "gu-IN", "name": "Gujarati", "voiceCount": 2 },
    { "code": "mr-IN", "name": "Marathi", "voiceCount": 2 },
    { "code": "es-ES", "name": "Spanish", "voiceCount": 3 },
    { "code": "fr-FR", "name": "French", "voiceCount": 2 },
    { "code": "de-DE", "name": "German", "voiceCount": 2 }
  ]
}
```

---

## GET /api/voices

Returns available voices.

| Query parameter | Required | Description |
|---|---|---|
| `language` | no | Only voices of this language, e.g. `en-US` |

**Response `200`**

```json
{
  "voices": [
    {
      "id": "en-us-female",
      "name": "English Female (US)",
      "language": "en-US",
      "gender": "Female",
      "accent": "American",
      "style": "Normal"
    },
    {
      "id": "en-gb-female",
      "name": "English Female (UK)",
      "language": "en-US",
      "gender": "Female",
      "accent": "British",
      "style": "Normal"
    }
  ]
}
```

**Errors:** `400 INVALID_LANGUAGE` when `language` is not supported.

---

## POST /api/tts

Converts text into speech.

**Headers:** `Content-Type: application/json`

**Request**

```json
{
  "text": "Hello, welcome to the Text-to-Speech application.",
  "language": "en-US",
  "voice": "en-us-female"
}
```

| Field | Type | Rules |
|---|---|---|
| `text` | string | Required, not empty after trimming, at most `MAX_TEXT_LENGTH` (default 500) characters, must contain a letter or number. Control characters, zero-width characters and `<` `>` are removed. |
| `language` | string | Must be a code returned by `GET /api/languages`. |
| `voice` | string | Must be an `id` returned by `GET /api/voices` **and** belong to `language`. |

**Response `201 Created`**

```json
{
  "success": true,
  "audioUrl": "/audio/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed.mp3",
  "downloadUrl": "/audio/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed.mp3?download=1",
  "format": "mp3",
  "sizeBytes": 20544,
  "expiresAt": "2026-12-18T10:30:00.000Z",
  "language": "en-US",
  "voice": "en-us-female",
  "characters": 49
}
```

**Errors**

| Status | Code | When |
|---|---|---|
| 400 | `INVALID_REQUEST` | Body is not a JSON object |
| 400 | `INVALID_JSON` | Body is malformed JSON |
| 400 | `INVALID_TEXT` | `text` missing or not a string |
| 400 | `EMPTY_TEXT` | `text` is empty |
| 400 | `TEXT_TOO_LONG` | `text` longer than the limit (`details.maxLength`) |
| 400 | `UNSUPPORTED_TEXT` | `text` has no letters or numbers |
| 400 | `INVALID_LANGUAGE` | Language not supported |
| 400 | `INVALID_VOICE` | Voice does not exist |
| 400 | `VOICE_LANGUAGE_MISMATCH` | Voice does not belong to the language |
| 401 | `TTS_AUTH_FAILED` / `TTS_API_KEY_MISSING` | TTS provider rejected or missing API key |
| 413 | `PAYLOAD_TOO_LARGE` | Body larger than 10 KB |
| 415 | `UNSUPPORTED_CONTENT_TYPE` | Content-Type is not `application/json` |
| 429 | `TOO_MANY_REQUESTS` / `TTS_RATE_LIMITED` | Rate limit hit (ours or the provider's) |
| 500 | `INTERNAL_SERVER_ERROR` | Unexpected server error |
| 503 | `TTS_SERVICE_UNAVAILABLE` / `TTS_TIMEOUT` | TTS provider down, unreachable or too slow |

---

## GET /audio/:fileName

Streams a generated audio file (`audio/mpeg`).
Add `?download=1` to receive it as an attachment (`Content-Disposition: attachment`).

Files are temporary: they are deleted after `AUDIO_TTL_MINUTES` (default 30).

**Errors:** `404 AUDIO_NOT_FOUND` when the file does not exist, has expired, or the name is not a server-generated UUID.

---

## Other responses

| Status | Code | When |
|---|---|---|
| 403 | `CORS_FORBIDDEN` | Browser request from an origin not in `CORS_ORIGIN` |
| 404 | `NOT_FOUND` | Unknown route |

## Rate limits

Every response includes `RateLimit` / `RateLimit-Policy` headers.

| Scope | Default |
|---|---|
| All `/api` and `/audio` requests | 60 per minute per IP |
| `POST /api/tts` | 10 per minute per IP |
