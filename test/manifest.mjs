import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const failures = [];
function check(condition, message) {
  if (!condition) failures.push(message);
}
function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

check(pkg.name === 'dsh-whale-persona-panel', 'package name should be dsh-whale-persona-panel');
check(pkg.type === 'module', 'package should be ESM');
check(pkg.license === 'MIT', 'license should be MIT');
check(exists('LICENSE'), 'LICENSE file missing');
check(typeof pkg.description === 'string' && pkg.description.length > 0, 'description missing');
check(pkg.engines && pkg.engines.dsh === '^0.4.0-rc.1', 'engines.dsh should be ^0.4.0-rc.1');
check(pkg.dsh && pkg.dsh.bundle && pkg.dsh.bundle.patch === './cordis.patch.yml', 'dsh.bundle.patch missing');
check(pkg.dsh && pkg.dsh.client && pkg.dsh.client.platform === 'web', 'dsh.client.platform should be web');
check(Array.isArray(pkg.dsh && pkg.dsh.client && pkg.dsh.client.inject), 'dsh.client.inject should be a list');

const requiredExports = ['.', './client', './icon', './package.json'];
for (const key of requiredExports) {
  check(pkg.exports && typeof pkg.exports[key] === 'string', `exports["${key}"] missing`);
}
check(pkg.exports && pkg.exports['./locale/*.json'] === './locale/*.json', 'locale export missing');

for (const [key, target] of Object.entries(pkg.exports || {})) {
  if (key.includes('*')) continue;
  check(exists(target), `export ${key} points to a missing file: ${target}`);
}
check(exists('locale/zh.json') && exists('locale/en.json'), 'locale files missing');

const patch = fs.readFileSync(path.join(root, 'cordis.patch.yml'), 'utf8');
check(patch.includes(`name: '${pkg.name}'`), 'cordis.patch.yml should reference the package name');
check(!/D:[\\/]|C:[\\/]|Users[\\/]/i.test(patch), 'cordis.patch.yml should not contain local paths');

for (const file of ['README.md', 'README.en.md', 'CHANGELOG.md', 'SECURITY.md', 'test/smoke.mjs', 'test/manifest.mjs']) {
  check(exists(file), `${file} missing`);
}
for (const file of ['README.md', 'README.en.md']) {
  const text = fs.readFileSync(path.join(root, file), 'utf8');
  check(text.includes('dsh plugin --profile desktop add github:AlcodFBIOPEN/dsh-whale-persona-panel'), `${file} should document the install command`);
}

const whitelist = new Set(pkg.files || []);
for (const entry of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'README.md', 'CHANGELOG.md', 'LICENSE']) {
  check(whitelist.has(entry), `package.json files whitelist should include ${entry}`);
}
check(whitelist.has('locale/*.json'), 'package.json files whitelist should include locale/*.json');

if (failures.length > 0) {
  console.error('MANIFEST CHECK FAILED');
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
console.log(`MANIFEST CHECK OK ${pkg.name}@${pkg.version}`);
