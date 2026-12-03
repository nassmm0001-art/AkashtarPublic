// Packs the app files and the artwork into app.enc, locked with the key in APP_KEY (AES-256-GCM, key from scrypt).
// The key lives in the GitHub Actions secret APP_KEY and in the owner's private key file; the build unlocks it with unlock.mjs.
//   APP_KEY=... node tools/lock.mjs        (run in the repository folder, with app/ and assets/ filled in)
import { execFileSync } from 'node:child_process';
import { randomBytes, scryptSync, createCipheriv } from 'node:crypto';
import fs from 'node:fs';
const pass = process.env.APP_KEY; if (!pass) throw new Error('APP_KEY is not set');
const files = ['app/Akashtar.html', 'app/main.js', 'app/preload.js', 'app/icon.ico', 'app/icon.png',
  ...fs.readdirSync('assets').filter((f) => /\.(webp|jpg|png)$/.test(f)).map((f) => 'assets/' + f)];
execFileSync('tar', ['-czf', 'app.tgz', ...files]);
const salt = randomBytes(16), iv = randomBytes(12), key = scryptSync(pass, salt, 32);
const c = createCipheriv('aes-256-gcm', key, iv), body = Buffer.concat([c.update(fs.readFileSync('app.tgz')), c.final()]);
fs.writeFileSync('app.enc', Buffer.concat([Buffer.from('AKE1'), salt, iv, c.getAuthTag(), body])); fs.rmSync('app.tgz');
console.log('app.enc', files.length, 'files', (body.length / 1e6).toFixed(1), 'MB');
