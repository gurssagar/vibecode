// Fix mobile app launcher
const { spawn } = require('child_process');
const path = require('path');

const nodeDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\node20\\node-v20.11.1-win-x64';
const projectDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app';

const env = {
  ...process.env,
  PATH: nodeDir + ';' + process.env.PATH,
  ANDROID_HOME: 'C:\\AndroidSDK',
  ANDROID_SDK_ROOT: 'C:\\AndroidSDK',
  JAVA_HOME: 'C:\\AndroidSDK\\jdk-17.0.11+9',
};

const nodeExe = path.join(nodeDir, 'node.exe');
const npxCmd = path.join(nodeDir, 'npx.cmd');

console.log('Step 1: Fix dependencies with expo install...');

const install = spawn(npxCmd, ['expo', 'install'], {
  cwd: projectDir,
  env,
  stdio: 'inherit',
  shell: true
});

install.on('close', (code) => {
  console.log('Expo install finished with code:', code);
  
  console.log('\nStep 2: Starting Expo web...');
  
  const expo = spawn(npxCmd, ['expo', 'start', '--web', '--port', '9001', '--clear'], {
    cwd: projectDir,
    env,
    stdio: 'inherit',
    shell: true
  });
  
  expo.on('error', (err) => console.error('Failed:', err));
});
