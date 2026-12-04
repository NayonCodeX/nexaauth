/* NexaAuth — TOTP test.
 * Loads www/app.js in a VM with the real WebCrypto (Node 24) and checks
 * the app's own totp() against the RFC 6238 Appendix B vectors, plus the
 * labelled test secret JBSWY3DPEHPK3PXP. Run: node tests/totp-test.js
 * (or: npm test)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const src = fs.readFileSync(path.join(__dirname, '..', 'www', 'app.js'), 'utf8');
const sandbox = { console, TextEncoder, TextDecoder, URL, URLSearchParams, crypto: globalThis.crypto, localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} }, btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary') };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);

const vectors8 = [
  [59, '94287082'], [1111111109, '07081804'], [1111111111, '14050471'],
  [1234567890, '89005924'], [2000000000, '69279037'], [20000000000, '65353130'],
];
const vectors6 = [
  [59, '287082'], [1111111109, '081804'], [1111111111, '050471'],
  [1234567890, '005924'], [2000000000, '279037'], [20000000000, '353130'],
];
// The RFC vectors use the ASCII secret "12345678901234567890" as raw bytes.
// In Base32 that is GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ.
const RFC_SECRET_B32 = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

(async () => {
  let pass = 0, fail = 0;
  for (const [t, exp] of vectors8) {
    const got = await sandbox.totp(RFC_SECRET_B32, t, 8, 30);
    const ok = got === exp;
    console.log(`t=${t} 8-digit got=${got} expected=${exp} ${ok ? 'OK' : 'FAIL'}`);
    ok ? pass++ : fail++;
  }
  for (const [t, exp] of vectors6) {
    const got = await sandbox.totp(RFC_SECRET_B32, t, 6, 30);
    const ok = got === exp;
    console.log(`t=${t} 6-digit got=${got} expected=${exp} ${ok ? 'OK' : 'FAIL'}`);
    ok ? pass++ : fail++;
  }
  const testCode = await sandbox.totp('JBSWY3DPEHPK3PXP', 0, 6, 30);
  const testOk = testCode === '282760';
  console.log(`test secret JBSWY3DPEHPK3PXP at t=0: ${testCode} (expected 282760) ${testOk ? 'OK' : 'FAIL'}`);
  testOk ? pass++ : fail++;
  const uri = sandbox.parseOtpAuthUri('otpauth://totp/GitHub:testuser?secret=JBSWY3DPEHPK3PXP&issuer=GitHub&digits=6&period=30');
  const uriOk = uri.issuer === 'GitHub' && uri.account === 'testuser' && uri.secret === 'JBSWY3DPEHPK3PXP';
  console.log(`otpauth:// parse: ${JSON.stringify(uri)} ${uriOk ? 'OK' : 'FAIL'}`);
  uriOk ? pass++ : fail++;
  console.log(fail === 0 ? `ALL ${pass} CHECKS PASS` : `${fail} CHECK(S) FAILED (${pass} passed)`);
  process.exit(fail === 0 ? 0 : 1);
})().catch(e => { console.error('TEST ERROR:', e); process.exit(1); });
