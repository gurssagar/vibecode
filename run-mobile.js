// Fix mobile app with Node 20.19
const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const nodeDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\node-v20.19.0-win-x64';
const projectDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app';
const nodeExe = path.join(nodeDir, 'node.exe');
const npmCmd = path.join(nodeDir, 'npm.cmd');
const npxCmd = path.join(nodeDir, 'npx.cmd');

console.log('Node version:', execSync(`"${nodeExe}" --version`, { encoding: 'utf8' }));

const env = {
  ...process.env,
  PATH: nodeDir + ';' + process.env.PATH,
};

console.log('\n=== Starting Mobile App ===\n');

// Clean metro cache
const metroCache = path.join(projectDir, '.expo');
if (fs.existsSync(metroCache)) {
  fs.rmSync(metroCache, { recursive: true, force: true });
  console.log('Cleared Metro cache');
}

// Start expo
console.log('Starting Expo...');
const child = spawn(npxCmd, ['expo', 'start', '--web', '--port', '9500', '--no-dev'], {
  cwd: projectDir,
  env,
  stdio: 'inherit',
  shell: true
});

child.on('exit', (code) => {
  console.log('Expo exited with code:', code);
});
