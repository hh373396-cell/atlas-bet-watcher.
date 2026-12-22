import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/connection-security.js';
const normalize=globalThis.AtlasConnectionSecurity.normalizeWorkerUrl;
test('accepts only the official Atlas Worker root HTTPS URL',()=>assert.equal(normalize('https://atlas-bet-watcher-api.account123.workers.dev/'),'https://atlas-bet-watcher-api.account123.workers.dev'));
for(const value of [
 'http://atlas-bet-watcher-api.account123.workers.dev',
 'https://workers.dev',
 'https://workers.dev.evil.example',
 'https://evil.example',
 'https://evil-worker.account123.workers.dev',
 'https://atlas-bet-watcher-api.evil.example',
 'https://atlas-bet-watcher-api.account123.extra.workers.dev',
 'https://atlas-account.workers.dev',
 'https://user:pass@atlas-bet-watcher-api.account123.workers.dev',
 'https://atlas-bet-watcher-api.account123.workers.dev/path',
 'https://atlas-bet-watcher-api.account123.workers.dev/?target=evil',
 'https://atlas-bet-watcher-api.account123.workers.dev/#fragment'
])test('rejects unsafe Worker URL: '+value,()=>assert.throws(()=>normalize(value)));
