import test from 'node:test';
import assert from 'node:assert/strict';
import '../../v2/connection-security.js';
const normalize=globalThis.AtlasConnectionSecurity.normalizeWorkerUrl;
test('accepts a root HTTPS Cloudflare Workers URL',()=>assert.equal(normalize('https://atlas-account.workers.dev/'),'https://atlas-account.workers.dev'));
for(const value of ['http://atlas-account.workers.dev','https://workers.dev','https://workers.dev.evil.example','https://evil.example','https://user:pass@atlas-account.workers.dev','https://atlas-account.workers.dev/path','https://atlas-account.workers.dev/?target=evil','https://atlas-account.workers.dev/#fragment'])test('rejects unsafe Worker URL: '+value,()=>assert.throws(()=>normalize(value)));
