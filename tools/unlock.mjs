// Unlocks app.enc (made by lock.mjs) into app/ and assets/ with the key in APP_KEY. Used by the release build.
import { execFileSync } from 'node:child_process';
import { scryptSync, createDecipheriv } from 'node:crypto';
import fs from 'node:fs';
const pass = process.env.APP_KEY; if (!pass) throw new Error('APP_KEY is not set');
const b = fs.readFileSync('app.enc'); if (b.subarray(0, 4).toString() !== 'AKE1') throw new Error('not an app.enc file');
const salt = b.subarray(4, 20), iv = b.subarray(20, 32), tag = b.subarray(32, 48), key = scryptSync(pass, salt, 32);
const d = createDecipheriv('aes-256-gcm', key, iv); d.setAuthTag(tag);
fs.writeFileSync('app.tgz', Buffer.concat([d.update(b.subarray(48)), d.final()]));
execFileSync('tar', ['-xzf', 'app.tgz']); fs.rmSync('app.tgz'); fs.rmSync('app.enc');
console.log('unlocked', fs.readdirSync('app').join(' '));
