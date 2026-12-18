import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

// set env before importing the app
process.env.TTS_PROVIDER = 'mock';
process.env.MAX_TEXT_LENGTH = '500';
process.env.TTS_RATE_LIMIT_MAX = '1000';
process.env.RATE_LIMIT_MAX = '1000';
process.env.NODE_ENV = 'test';
const audioDir = await fs.mkdtemp(path.join(os.tmpdir(), 'tts-test-'));
process.env.AUDIO_DIR = audioDir;

const { default: request } = await import('supertest');
const { createApp } = await import('../app.js');
const { splitText } = await import('../services/providers/googleTranslateProvider.js');
const { sanitizeText } = await import('../utils/textUtils.js');

let app;
before(() => {
  app = createApp();
});
after(async () => {
  await fs.rm(audioDir, { recursive: true, force: true });
});

const tts = (body) => request(app).post('/api/tts').send(body);
const valid = { text: 'Hello, welcome to the Text-to-Speech application.', language: 'en-US', voice: 'en-us-female' };

// health / voices

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('GET /api/config exposes limits but no secrets', async () => {
  const res = await request(app).get('/api/config');
  assert.equal(res.status, 200);
  assert.equal(res.body.maxTextLength, 500);
  assert.ok(!JSON.stringify(res.body).toLowerCase().includes('key'));
});

test('GET /api/languages lists the spec languages', async () => {
  const res = await request(app).get('/api/languages');
  assert.equal(res.status, 200);
  const codes = res.body.languages.map((l) => l.code);
  for (const code of ['en-US', 'hi-IN', 'gu-IN', 'mr-IN', 'es-ES', 'fr-FR', 'de-DE']) {
    assert.ok(codes.includes(code), `missing ${code}`);
  }
});

test('GET /api/voices returns voices with name, language and gender', async () => {
  const res = await request(app).get('/api/voices');
  assert.equal(res.status, 200);
  assert.ok(res.body.voices.length > 0);
  for (const voice of res.body.voices) {
    assert.ok(voice.id && voice.name && voice.language && voice.gender);
    assert.equal(voice.options, undefined, 'provider options must not leak');
  }
});

test('GET /api/voices?language filters by language', async () => {
  const res = await request(app).get('/api/voices?language=hi-IN');
  assert.equal(res.status, 200);
  assert.ok(res.body.voices.every((v) => v.language === 'hi-IN'));
});

test('GET /api/voices with unknown language returns 400', async () => {
  const res = await request(app).get('/api/voices?language=xx-XX');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_LANGUAGE');
});

// post /api/tts success

test('POST /api/tts generates audio that can be played and downloaded', async () => {
  const res = await tts(valid);
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.match(res.body.audioUrl, /^\/audio\/[0-9a-f-]{36}\.mp3$/);

  const audio = await request(app).get(res.body.audioUrl);
  assert.equal(audio.status, 200);
  assert.match(audio.headers['content-type'], /audio\/mpeg/);

  const download = await request(app).get(res.body.downloadUrl);
  assert.equal(download.status, 200);
  assert.match(download.headers['content-disposition'], /attachment; filename="?speech-.*\.mp3"?/);
});

// validation errors

test('empty text returns 400 EMPTY_TEXT', async () => {
  const res = await tts({ ...valid, text: '   \n  ' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'EMPTY_TEXT');
});

test('missing text returns 400 INVALID_TEXT', async () => {
  const { text, ...rest } = valid;
  const res = await tts(rest);
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_TEXT');
});

test('text over the limit returns 400 TEXT_TOO_LONG', async () => {
  const res = await tts({ ...valid, text: 'a'.repeat(501) });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'TEXT_TOO_LONG');
  assert.equal(res.body.error.details.maxLength, 500);
});

test('text with only symbols returns 400 UNSUPPORTED_TEXT', async () => {
  const res = await tts({ ...valid, text: '!!! ??? ...' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'UNSUPPORTED_TEXT');
});

test('invalid language returns 400 INVALID_LANGUAGE', async () => {
  const res = await tts({ ...valid, language: 'xx-XX' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_LANGUAGE');
});

test('invalid voice returns 400 INVALID_VOICE', async () => {
  const res = await tts({ ...valid, voice: 'does-not-exist' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_VOICE');
});

test('voice from another language returns 400 VOICE_LANGUAGE_MISMATCH', async () => {
  const res = await tts({ ...valid, voice: 'hi-in-female' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VOICE_LANGUAGE_MISMATCH');
});

test('non-JSON Content-Type returns 415', async () => {
  const res = await request(app).post('/api/tts').set('Content-Type', 'text/plain').send('hello');
  assert.equal(res.status, 415);
  assert.equal(res.body.error.code, 'UNSUPPORTED_CONTENT_TYPE');
});

test('malformed JSON returns 400 INVALID_JSON', async () => {
  const res = await request(app).post('/api/tts').set('Content-Type', 'application/json').send('{"text": ');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_JSON');
});

// provider failures

test('TTS provider unavailable returns 503', async () => {
  const res = await tts({ ...valid, text: 'Hello [[mock:unavailable]]' });
  assert.equal(res.status, 503);
  assert.equal(res.body.error.code, 'TTS_SERVICE_UNAVAILABLE');
});

test('invalid API key at the provider returns 401', async () => {
  const res = await tts({ ...valid, text: 'Hello [[mock:auth]]' });
  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'TTS_AUTH_FAILED');
});

// routing / security

test('unknown route returns 404', async () => {
  const res = await request(app).get('/api/nope');
  assert.equal(res.status, 404);
});

test('audio path traversal is rejected with 404', async () => {
  const res = await request(app).get('/audio/..%2F..%2F.env');
  assert.equal(res.status, 404);
});

test('disallowed CORS origin returns 403', async () => {
  const res = await request(app).get('/api/health').set('Origin', 'https://evil.example');
  assert.equal(res.status, 403);
  assert.equal(res.body.error.code, 'CORS_FORBIDDEN');
});

// unit tests

test('splitText keeps chunks within 200 characters', () => {
  const text = 'This is a sentence. '.repeat(30) + 'x'.repeat(450);
  const chunks = splitText(text);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((c) => c.length <= 200));
  assert.equal(chunks.join('').replace(/\s/g, ''), text.replace(/\s/g, ''));
});

test('sanitizeText removes control characters and markup', () => {
  assert.equal(sanitizeText('  Hi\u0000 <b>there</b>\u200B  '), 'Hi b there /b');
});
