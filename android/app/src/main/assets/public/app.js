/* NexaAuth — offline TOTP authenticator.
 * Final app name: NexaAuth.
 * TOTP: RFC 6238, HMAC-SHA-1, 30-second period, 6 digits.
 * Secrets stay on this device only. Nothing is sent to any server.
 * PIN lock: SHA-256 hash stored locally. Backup: AES-GCM + PBKDF2.
 * Design direction still pending the user's pick
 * (Stealth Mode / Vault / Terminal Style) — core engine is direction-independent.
 */
'use strict';

const STORE_KEY = 'nexaauth.accounts.v1';
const PIN_KEY = 'nexaauth.pin.v1';
const TEST_SECRET = 'JBSWY3DPEHPK3PXP'; // RFC test secret, labelled as test only

/* ---------- Base32 ---------- */
const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Decode(input) {
  const clean = input.toUpperCase().replace(/[\s=-]/g, '');
  if (!/^[A-Z2-7]*$/.test(clean)) throw new Error('Invalid Base32 secret');
  let bits = 0, value = 0;
  const bytes = [];
  for (const ch of clean) {
    value = (value << 5) | B32_ALPHABET.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((value >>> bits) & 0xff);
    }
  }
  return new Uint8Array(bytes);
}
function base32Encode(bytes) {
  let bits = 0, value = 0, out = '';
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      bits -= 5;
      out += B32_ALPHABET[(value >>> bits) & 31];
    }
  }
  if (bits > 0) out += B32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}
function randomSecret() {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return base32Encode(bytes);
}

/* ---------- TOTP (RFC 6238, SHA-1, 30s, 6 digits) ---------- */
async function hotp(secretBytes, counter, digits) {
  const counterBuf = new ArrayBuffer(8);
  const view = new DataView(counterBuf);
  // 64-bit big-endian counter; high 32 bits are 0 for any realistic time
  view.setUint32(0, Math.floor(counter / 0x100000000));
  view.setUint32(4, counter >>> 0);
  const key = await crypto.subtle.importKey('raw', secretBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, counterBuf));
  const offset = sig[sig.length - 1] & 0x0f;
  const binary = ((sig[offset] & 0x7f) << 24) | ((sig[offset + 1] & 0xff) << 16) |
                 ((sig[offset + 2] & 0xff) << 8) | (sig[offset + 3] & 0xff);
  return String(binary % (10 ** digits)).padStart(digits, '0');
}
async function totp(secret, unixSeconds, digits = 6, period = 30) {
  const secretBytes = base32Decode(secret);
  const counter = Math.floor(unixSeconds / period);
  return hotp(secretBytes, counter, digits);
}
function secondsRemaining(unixSeconds, period = 30) {
  return period - (Math.floor(unixSeconds) % period);
}

/* ---------- otpauth:// URI ---------- */
function parseOtpAuthUri(uri) {
  const m = uri.trim().match(/^otpauth:\/\/totp\/([^?]+)\?(.+)$/i);
  if (!m) throw new Error('Not a valid otpauth:// URI');
  const label = decodeURIComponent(m[1]);
  const params = new URLSearchParams(m[2]);
  const secret = params.get('secret');
  if (!secret) throw new Error('QR code has no secret');
  const issuerParam = params.get('issuer') || '';
  let issuer = issuerParam, account = label;
  if (label.includes(':')) {
    const parts = label.split(':');
    issuer = issuer || parts[0];
    account = parts.slice(1).join(':');
  }
  const digits = parseInt(params.get('digits') || '6', 10);
  const period = parseInt(params.get('period') || '30', 10);
  const algorithm = (params.get('algorithm') || 'SHA1').toUpperCase();
  if (algorithm !== 'SHA1') throw new Error('Only SHA-1 TOTP is supported (most services use SHA-1)');
  if (digits !== 6 && digits !== 8) throw new Error('Only 6 or 8 digit codes are supported');
  return { issuer: issuer || 'Account', account: account || 'Account', secret: secret.toUpperCase(), digits, period };
}
function buildOtpAuthUri(acc) {
  const label = encodeURIComponent((acc.issuer ? acc.issuer + ':' : '') + acc.account);
  return `otpauth://totp/${label}?secret=${acc.secret}&issuer=${encodeURIComponent(acc.issuer)}&digits=${acc.digits || 6}&period=${acc.period || 30}&algorithm=SHA1`;
}

/* ---------- Storage (device only) ---------- */
function loadAccounts() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (e) { return []; }
}
function saveAccounts(list) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
}
function addAccount(acc) {
  const list = loadAccounts();
  acc.id = acc.id || ('acc_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
  acc.digits = acc.digits || 6;
  acc.period = acc.period || 30;
  acc.createdAt = acc.createdAt || Date.now();
  list.push(acc);
  saveAccounts(list);
  return acc;
}
function updateAccount(id, patch) {
  const list = loadAccounts();
  const i = list.findIndex(a => a.id === id);
  if (i < 0) return;
  Object.assign(list[i], patch);
  saveAccounts(list);
}
function deleteAccount(id) {
  saveAccounts(loadAccounts().filter(a => a.id !== id));
}

/* ---------- PIN lock (SHA-256 of PIN, stored locally) ---------- */
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function setPin(pin) {
  if (!/^\d{4,8}$/.test(pin)) throw new Error('PIN must be 4–8 digits');
  localStorage.setItem(PIN_KEY, await sha256Hex('nexaauth-pin:' + pin));
}
async function checkPin(pin) {
  const stored = localStorage.getItem(PIN_KEY);
  if (!stored) return true;
  return (await sha256Hex('nexaauth-pin:' + pin)) === stored;
}
function hasPin() { return !!localStorage.getItem(PIN_KEY); }
function clearPin() { localStorage.removeItem(PIN_KEY); }

/* ---------- Encrypted backup (AES-GCM + PBKDF2, password only) ---------- */
async function exportBackup(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const aesKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    key, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const data = new TextEncoder().encode(JSON.stringify({ app: 'NexaAuth', version: 1, exportedAt: new Date().toISOString(), accounts: loadAccounts() }));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, data);
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  return JSON.stringify({ app: 'NexaAuth', format: 'nexaauth-backup-v1', salt: b64(salt), iv: b64(iv), data: b64(ct) }, null, 2);
}
async function importBackup(jsonText, password) {
  const backup = JSON.parse(jsonText);
  if (backup.format !== 'nexaauth-backup-v1' || !backup.salt || !backup.iv || !backup.data) {
    throw new Error('Not a NexaAuth backup file');
  }
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const aesKey = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: unb64(backup.salt), iterations: 100000, hash: 'SHA-256' },
    key, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  let plain;
  try {
    plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(backup.iv) }, aesKey, unb64(backup.data));
  } catch (e) { throw new Error('Wrong backup password, or the file is damaged'); }
  const parsed = JSON.parse(new TextDecoder().decode(plain));
  if (!Array.isArray(parsed.accounts)) throw new Error('Backup has no accounts');
  const existing = loadAccounts();
  const seen = new Set(existing.map(a => a.id));
  for (const acc of parsed.accounts) {
    if (!acc.secret || !seen.has(acc.id)) { existing.push(acc); seen.add(acc.id); }
  }
  saveAccounts(existing);
  return parsed.accounts.length;
}
