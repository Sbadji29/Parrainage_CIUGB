const { spawn } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const shell = process.platform === 'win32';

const services = [
  { name: 'FRONTEND', cwd: path.join(root, 'frontend') },
  { name: 'BACKEND', cwd: path.join(root, 'backend') },
];

const children = services.map(({ name, cwd }) => {
  const child = spawn(npm, ['run', 'dev'], { cwd, stdio: 'inherit', shell });
  child.on('exit', (code) => {
    if (code && code !== 0) console.error(`${name} arrêté avec le code ${code}.`);
  });
  return child;
});

function shutdown() {
  for (const child of children) {
    if (!child.killed) child.kill();
  }
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
