// Fix mobile app - clean install with legacy-peer-deps
const { spawn, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const nodeDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\node20\\node-v20.11.1-win-x64';
const projectDir = 'C:\\Users\\Gursa\\Desktop\\vibecode\\apps\\mobile-app';
const nodeExe = path.join(nodeDir, 'node.exe');
const npmCmd = path.join(nodeDir, 'npm.cmd');

const env = {
  ...process.env,
  PATH: nodeDir + ';' + process.env.PATH,
};

console.log('=== Fixing Mobile App ===\n');

// Step 1: Remove node_modules and package-lock
console.log('Step 1: Cleaning...');
const modulesPath = path.join(projectDir, 'node_modules');
const lockPath = path.join(projectDir, 'package-lock.json');

if (fs.existsSync(modulesPath)) {
  fs.rmSync(modulesPath, { recursive: true, force: true });
  console.log('Removed node_modules');
}
if (fs.existsSync(lockPath)) {
  fs.unlinkSync(lockPath);
  console.log('Removed package-lock.json');
}

// Step 2: Install with legacy-peer-deps
console.log('\nStep 2: Installing dependencies with legacy-peer-deps...');

try {
  execSync(`"${npmCmd}" install --legacy-peer-deps`, {
    cwd: projectDir,
    env,
    stdio: 'inherit'
  });
  console.log('Installation complete!');
} catch (e) {
  console.error('Installation failed:', e.message);
}

// Step 3: Start expo
console.log('\nStep 3: Starting Expo web...');
const child = spawn(npmCmd, ['expo', 'start', '--web', '--port', '9001', '--clear'], {
  cwd: projectDir,
  env,
  stdio: 'inherit',
  shell: true
});

child.on('exit', (code) => {
  console.log('Expo exited with code:', code);
});
