import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const scriptDir = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(scriptDir, '..');
const distDir = resolve(pkgRoot, 'dist');

mkdirSync(distDir, { recursive: true });

// Concatène le CSS officiel de driver.js suivi des variables/surcharges optionnelles de guide.css
const driverCssPath = require.resolve('driver.js/dist/driver.css');
const driverCss = readFileSync(driverCssPath, 'utf8');
const guideCss = readFileSync(resolve(pkgRoot, 'src/styles/guide.css'), 'utf8');

writeFileSync(resolve(distDir, 'styles.css'), `${driverCss}\n\n${guideCss}\n`, 'utf8');
copyFileSync(resolve(pkgRoot, 'src/styles/guide.css'), resolve(distDir, 'guide.css'));
