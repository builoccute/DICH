import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const requiredFiles = [
  'package.json',
  'wrangler.toml',
  'package-lock.json',
  'public/index.html',
  'public/favicon.svg',
  'public/assets/logo.jpg',
  'src/worker.js',
  'src/services/ai-translator.js',
  'src/services/document-service.js',
  'src/services/website-service.js',
  'src/services/image-service.js',
  'src/services/email-service.js',
  'src/templates/error-pages.js'
];

for (const file of requiredFiles) {
  if (!existsSync(resolve(file))) {
    console.error(`[BUILD ERROR] Missing required file: ${file}`);
    process.exit(1);
  }
}

const jsFiles = requiredFiles.filter((f) => f.endsWith('.js'));
for (const file of jsFiles) {
  execSync(`node --check "${file}"`, { stdio: 'inherit' });
}

const indexContent = readFileSync(resolve('public/index.html'), 'utf8');
const bannedPublicStrings = ['dichthuat.wordbridge.io.vn', 'ĐKSD', 'QRT', 'XLDL', 'CSBM'];
for (const term of bannedPublicStrings) {
  if (indexContent.includes(term)) {
    console.error(`[BUILD ERROR] Forbidden public string found in public/index.html: ${term}`);
    process.exit(1);
  }
}

console.log(`[BUILD OK] Verified ${requiredFiles.length} core files and syntax checks passed.`);
