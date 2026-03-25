// Launch mobile app in Android emulator
const { spawn, execSync } = require('child_process');
const path = require('path');

const nodeDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\node-v20.19.0-win-x64';
const projectDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app';
const nodeExe = path.join(nodeDir, 'node.exe');
const npxCmd = path.join(nodeDir, 'npx.cmd');

console.log('Node version:', execSync(`"${nodeExe}" --version`, { encoding: 'utf8' }).trim());

const env = {
  ...process.env,
  PATH: nodeDir + ';' + process.env.PATH,
  ANDROID_HOME: 'C:\\AndroidSDK',
  ANDROID_SDK_ROOT: 'C:\\AndroidSDK',
  JAVA_HOME: 'C:\\AndroidSDK\\jdk-17.0.11+9',
};

console.log('\n=== Starting Mobile App in Android Emulator ===\n');

// Start Expo with Android - this will auto-launch emulator
const child = spawn(npxCmd, ['expo', 'start', '--android'], {
  cwd: projectDir,
  env,
  stdio: 'inherit',
  shell: true
});

child.on('exit', (code) => {
  console.log('Expo exited with code:', code);
});
