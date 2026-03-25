// Simple launcher for mobile app - web mode
const { spawn } = require('child_process');
const path = require('path');

const nodeDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\node20\\node-v20.11.1-win-x64';
const nodeExe = path.join(nodeDir, 'node.exe');
const projectDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app';
const npmDir = path.join(nodeDir, 'node_modules', 'npm', 'bin');

const env = {
  ...process.env,
  PATH: nodeDir + ';' + npmDir + ';' + process.env.PATH,
  ANDROID_HOME: 'C:\\AndroidSDK',
  ANDROID_SDK_ROOT: 'C:\\AndroidSDK',
  JAVA_HOME: 'C:\\AndroidSDK\\jdk-17.0.11+9',
};

console.log('Starting with Node 20...');
console.log('Mode: Web (no emulator needed)');

// Use npx.cmd on Windows with port 8082
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const child = spawn(npxCmd, ['expo', 'start', '--web', '--port', '9000', '--clear'], {
  cwd: projectDir,
  env,
  stdio: 'inherit',
  shell: true,
  windowsHide: false
});

child.on('error', (err) => {
  console.error('Failed to start:', err);
});

child.on('exit', (code) => {
  console.log('Exited with code:', code);
});
