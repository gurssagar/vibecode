// Launch Android emulator, then run Expo
const { spawn, execSync } = require('child_process');
const path = require('path');

const nodeDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\node-v20.19.0-win-x64';
const projectDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app';
const androidDir = 'C:\\AndroidSDK';

const env = {
  ...process.env,
  PATH: nodeDir + ';' + androidDir + ';' + androidDir + '\\emulator;' + androidDir + '\\platform-tools;' + process.env.PATH,
  ANDROID_HOME: androidDir,
  ANDROID_SDK_ROOT: androidDir,
  JAVA_HOME: 'C:\\AndroidSDK\\jdk-17.0.11+9',
};

console.log('=== Launching Android Emulator ===\n');

// Launch emulator in background
const emulator = spawn('emulator', ['-avd', 'devlink', '-no-audio', '-no-window'], {
  env,
  stdio: 'inherit',
  detached: true
});

console.log('Emulator starting... (this may take a minute)');

// Wait for emulator to start
setTimeout(() => {
  console.log('\n=== Starting Expo ===\n');
  
  const npxCmd = path.join(nodeDir, 'npx.cmd');
  const expo = spawn(npxCmd, ['expo', 'start', '--android'], {
    cwd: projectDir,
    env,
    stdio: 'inherit',
    shell: true
  });
  
  expo.on('exit', (code) => {
    console.log('Expo exited with code:', code);
  });
}, 60000); // Wait 60 seconds for emulator
